import { DioramaPieceState } from 'pixi-common'
import * as LEVELS from './levels/levels'
import ControllerHandler from './diorama/controller-handler'
import LevelIntro from './ui/level-intro'
import HUD from './hud/hud'
import GamePhases from './hud/phases'
import Rewards from './ui/rewards'

// https://ondras.github.io/rot.js/hp/

const MAX_HEALTH = 6
const MAX_ENERGY = 5
const UPDATE_INTERVAL = 250 // this is very sensitive as it affects AI strategy.update(), skipUpdates etc

/**
 * @typedef {import('pixi-common').Engine} Engine
 * @typedef {import('./ai/ai').default} AIHandler
 * @typedef {import('pixi-common').DioramaCharacter} DioramaCharacter
 */
export default class Game {
    /**
     * @param {Engine} engine 
     */
    constructor(engine) {
        this.engine = engine

        /**
         * @type {import('pixi-common').Diorama}
         */
        this.diorama = null
         
        /**
         * @type {import('../../pixi-common/@types').DioramaPlayer}
         */
        this.player = null

        /**
         * @type {[AIHandler]}
         */
        this.ai = []

        this.state = {
            levelId: 0,
            isAlive: true,
            health: MAX_HEALTH,
            energy: (MAX_ENERGY / 2),

            consecutiveKills: 0,
            bossHealth: 0,

            // BOOSTABLE
            blockDuration: 1000,
            attackDistance: 174,
            healthBuildIncrement: 0.2
        }
        this.isRunning = false
        this.awaitingSpawn = false
    }

    async load(levelId) {
        this.state.levelId = levelId
        this.level = LEVELS.byIndex(this, levelId)
        const spriteSheets = this.level.spriteSheets
        return new Promise((resolve, reject) => {
            if (spriteSheets) {
                // console.log(`Game.load() loading scene spritesheets ${JSON.stringify(spriteSheets)}`)
                this.engine.load(spriteSheets)
                    .then(() => {
                        // console.log('Game.load() loaded scene spritesheets')
                        resolve()
                    })
                    .catch((error) => {
                        reject(`Could not load scene spritesheets:${error}`)
                    })
            } else {
                // console.log('Game.load() no scene spritesheets')
                resolve()
            }
        })
    }

    start() {
        const intro = new LevelIntro(this.engine, this.level)
        intro.display(() => {
            this._doStart()
        })
    }

    /**
     * @param {number} phase 
     */
    goToPhase(phase) {
        // console.log(`Game.goToPhase() ${phase}`)
        this.phase = phase
        if (phase < 4) {
            this.level.setPhase(phase)
        } else {
            this.level.end()
        }
    }

    // --- handler events

    /**
     * @param {boolean} didWin 
     */
    levelComplete(didWin) {
        if (this.isRunning) {
            this.isRunning = false
            
            const engine = this.engine

            this.diorama.disableMovement()
            engine.disableKeyboard()
            
            
            if (didWin) {
                engine.timer.onceAfter(800, () => {
                    this.player.updateState(DioramaPieceState.WIN)
                })
            }

            engine.timer.onceAfter(2000, () => {
                engine.timer.cancel(this.updateTimerId)
                if (didWin) {
                    const go = () => {
                        engine.remove(button.sprite)
                        this._showRewardsAndProceed()
                    }
                    engine.interceptKeyboard(go)

                    let button = {
                        background: engine.makeAnimatedSprite('hud', 'button_bg_blue'),
                        content: engine.makeSprite('hud', 'button_win.png'),
                        onclick: go
                    }
                    button = engine.makeButton(button)
                    engine.add(button.sprite)
                } else {
                    const go = () => {
                        engine.remove(button.sprite)
                        this._backToTitle()
                    }
                    engine.interceptKeyboard(go)

                    let button = {
                        background: engine.makeAnimatedSprite('hud', 'button_bg_red'),
                        content: engine.makeSprite('hud', 'button_lose.png'),
                        onclick: go
                    }
                    button = engine.makeButton(button)
                    engine.add(button.sprite)
                }
            })
        }
    }

    playerUsesEnergy() {
        if (this.state.energy > 0) {
            this.state.energy--
            if (this.state.energy < 0) { // race condition when pressing the attack and block button at the same time
                this.state.energy = 0
            }
            this.hud.update()
            return true
        } else {
            return false
        }
    }

    playerTakesHit() {
        this.state.health--
        this.state.consecutiveKills = 0

        const health = Math.floor(this.state.health)
        if (health === 1) {
            this.state.energy = 0 // lose all energy
            this.hud.update('banner_damage')
            return true
        } else if (health <= 0) {
            this.state.health = 0
            this.state.energy = 0
            this.state.isAlive = false
            this.player.die()
            this.hud.update('banner_damage')
            return false
        } else {
            this.hud.update('banner_damage')
            return true
        }
    }

    playerKillsCharacter() {        
        let health = Math.floor(this.state.health)

        // Only regain partially lost health
        if (health === 0) {
            console.error('Game.playerKillsCharacter() player is dead')
            return
        } else if((health % 2) !== 0) { // 1, 3, 5
            this.state.health = health + 1
        }

        this.state.consecutiveKills++
        if (this.state.consecutiveKills >= 3) {
            this.state.consecutiveKills = 0 
            if (this.state.health <= MAX_HEALTH) {
                this.state.health += 1
                if (this.state.health > MAX_HEALTH) {
                    this.state.health = MAX_HEALTH
                }
            }
            this.state.energy = MAX_ENERGY // regain full energy
            console.log(`Game.playerKillsCharacter() 3-kill bonus => ${this.state.health}`)
            this.hud.update('banner_health')
        } else {
            this.hud.update()
        }
    }

    bossTakesHit() {
        this.state.bossHealth--
        this.hud.update()
        return this.state.bossHealth > 0
    }

    // ---- Rewards

    availableRewards() {
        return []
    }

    /**
     * 
     * @param {Rewards.TYPE} type 
     */
    applyRewardAndProceed(type) {
        this.rewards.done()
        this.rewards = null

        switch(type) {
        case Rewards.TYPE.HEALTH:
            console.log('Game.applyRewardAndProceed() HEALTH')
            break
        case Rewards.TYPE.DASH:
            console.log('Game.applyRewardAndProceed() DASH')
            break
        case Rewards.TYPE.BLOCK:
            console.log('Game.applyRewardAndProceed() BLOCK')
            break
        case Rewards.TYPE.LUCK:
            console.log('Game.applyRewardAndProceed() LUCK')
            break
        }

        this.state.levelId++
        console.log(`Game.applyRewardAndProceed() proceed to levelId:${this.state.levelId}`)
        this.load(this.state.levelId)
            .then(() => {
                this.start()
            })
    }


    // --- private

    _doStart() {
        this.state.consecutiveKills = 0 // reset consecutive kills

        this.phases = new GamePhases(this)
        this.hud = new HUD(this)
        this.controllerHandler = new ControllerHandler(this)

        this.diorama = this.engine.addDiorama({
            size: {
                width: 600,
                height: 600,
                portraitWidthPercentage: 0.95,
                landscapeHeightPercentage: 0.7
            },
            position: {
                landscapeAtPercentage: 0.1,
                portraitAtPercentage: 0.05
            },
            spriteSheet: 'diorama',
            surface: {
                sprite: this.level.scene.surfaceSprite,
                width: 500,
                height: 500,
                innerBorderWidth: 20, // Important this must be < 1/2 grid cell width/height to allow AI pathfinding to work
                rows: 12, // reducing this makes zIndex overlaps more prevalent
                columns: 12
            },
            foundation: { sprite: this.level.scene.foundationSprite },
            border: {
                corner: 'border_corner.png',
                horizontal: 'border_horizontal.png',
                vertical: 'border_vertical.png',
                topBadge: 'border_badge_top.png'
            }
        })

        // this.dpad = this.engine.addDPadController(
        //     {
        //         size: {
        //             width: this.diorama,
        //             height: 120,
        //             portraitWidthPercentage: 0.95
        //         },
        //         position: {
        //             below: this.diorama,
        //             padding: 10
        //         },
        //         spriteSheet: 'controls',
        //         dPadSprite: 'dpad',
        //         buttonOneSprite: 'button_two', // TODO - switch sprite file names around
        //         buttonTwoSprite: 'button_one'
        //     }, 
        //     this.controllerHandler)

        this.player = this.level.initialise()
        
        this.diorama.zoomToFull()

        // this.diorama.showDebugGrid()

        this.engine.fadeIn(this.diorama.container, 1000)
            .then(() => {
                this.hud.display()
                this.phases.display()

                this.diorama.enableMovement()

                if (this.dpad) {
                    this.dpad.enable()
                } else {
                    this.engine.enableKeyboard(this.controllerHandler)
                }

                this.diorama.moveCameraTo(this.player.location)
                    .then(() => {
                        this.level.start()
                        this.phases.start()
                        this.isRunning = true
                        this.updateTimerId = this.engine.timer.repeatEvery(UPDATE_INTERVAL, () => {  this._updateGame() })
                    })
            })
    }

    _updateGame() {
        let i = 0
        while(i < this.ai.length) {
            const ai = this.ai[i]
            if(!ai.update()) {
                this.playerKillsCharacter()

                this.diorama.removeCharacter(ai.piece)
                this.ai.splice(i, 1)
            } else {
                i++
            }
        }

        if(!this.state.isAlive) {
            return
        }

        if(this.level.willSpawnMoreCharacters) { // spawn new characters
            // console.log('Game._update() MORE SPAWNS TO COME')
            if(!this.awaitingSpawn) {
                this.awaitingSpawn = true
                this.level.spawnCharacters()
                    .then(spawned => {
                        let characterIsBoss = false
                        for(let character of spawned) {
                            this.ai.push(character)
                            if (character.isBoss) {
                                characterIsBoss = true
                            }
                        }
                        if (characterIsBoss) {
                            this._startBossFight()
                        }
                        this.awaitingSpawn = false
                        // console.log('Game._update() spawn done')
                    })
            }
        } else { // wait for existing characters to be killed
            // console.log('Game._update() NO NEW SPAWNS')
            const count = this.diorama.characterCount
            if (count <= 0) {
                this.levelComplete(true)
            } 
            // else {
            //     console.log(`Game._update() waiting to kill ${count}`)
            // }
        }
        

        // update stats
        if (this._canBuildEnergy()) {
            this.state.energy += 0.5
            if (this.state.energy > MAX_ENERGY) {
                this.state.energy = MAX_ENERGY
            }
            this.hud.update()
        } else if (this._canBuildHealth()) {
            this.state.health += this.state.healthBuildIncrement
            if (this.state.health > MAX_HEALTH) {
                this.state.health = MAX_HEALTH
            }
            this.hud.update()
        }
    }

    _startBossFight() {
        this.state.bossHealth = 5
        this.hud.displayBossLife()
    }

    _canBuildEnergy() {
        return (this.state.energy < MAX_ENERGY) &&
                !this.player.stateIs(DioramaPieceState.ATTACK) && 
                !this.player.stateIs(DioramaPieceState.BLOCK) &&
                !this.player.stateIs(DioramaPieceState.HIT)
    }

    _canBuildHealth() {
        const health = this.state.health
        return (this.state.energy === MAX_ENERGY) && 
                (health < MAX_HEALTH) &&
                (Math.floor(health % 2) !== 0) && // 1, 3, 5
                !this.player.stateIs(DioramaPieceState.HIT)
    }

    _showRewardsAndProceed() {
        this.engine.timer.cancelAll()

        this.engine.fadeOut(this.diorama.container, 800)
            .then(() => {
                this.engine.remove(this.diorama)

                this.rewards = new Rewards(this)
                this.rewards.display()
            })
    }

    _backToTitle() {
        this.engine.timer.cancelAll()

        this.engine.fadeOut(this.diorama.container, 800)
            .then(() => {
                this.engine.remove(this.diorama)

                window.location.reload()
            })
    }

    goDebugRewards() {
        this.rewards = new Rewards(this)
        this.rewards.display()
    }
}
