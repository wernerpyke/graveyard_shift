import { Calc, DioramaPieceState } from 'pixi-common'
import AIHandler, { AIStrategy } from './ai'
import { Idle, Roam, Block } from './strategies'

/**
 * @implements {import('pixi-common').DioramaPieceHandler}
 * 
 * @typedef {import('pixi-common').DioramaCharacter} DioramaCharacter
 * @typedef {import('pixi-common').DioramaPoint} DioramaPoint
 */
export default class JellyHandler extends AIHandler {
    /**
     * @param {DioramaPieceState} from
     * @param {DioramaPieceState} to
     */
    stateChanged(from, to ) {
        // console.log(`JellyHandler.stateChanged() from:${from} to:${to}`)

        if(from === DioramaPieceState.EMERGE) {
            this.nextStrategy = AIStrategy.NEXT.MOVE
            return
        }
        
        // Precedence order is important - first 'to' then 'from'
        if (to === DioramaPieceState.HIT) {
            super.doStartCharacterHit()
        } else if (to === DioramaPieceState.DIE) {
            super.doStartDeath()
        } else if (from === DioramaPieceState.HIT) { // Important lowest priority
            super.doEndCharacterHit()
            this.startStrategy(new Block(4, AIStrategy.NEXT.ATTACK))
        } else if (from === DioramaPieceState.DIE) {
            super.doEndDeath()
        } 
    }

    /**
     * @param {DioramaPoint} from
     * @param {DioramaPoint} to
     */
    moved(from, to) { // eslint-disable-line no-unused-vars
        if (this.character.stateIs(DioramaPieceState.DIE)) {
            super.doDeathMove()
        }
    }

    update() {
        const character = this.character
        if (character.stateIs(DioramaPieceState.EMERGE)) {
            return true
        } else if(!this.isAlive) {
            return false
        } else if (this.skipUpdates > 0) {
            this.skipUpdates--
            return true
        }

        if (!character.isMoving && !character.stateIs(DioramaPieceState.BLOCK)) {
            const distance = this.game.diorama.distanceBetween(character.location, this.game.player.location)
            if (distance.gridCells <= 2) {
                this.startStrategy(new Block(2, AIStrategy.NEXT.ATTACK))
            }
        }

        if(!this.hasStrategy) {
            if(this.nextStrategy === AIStrategy.NEXT.MOVE) {
                this.startStrategy(new Roam(1))
            } else if (this.nextStrategy === AIStrategy.NEXT.ATTACK) {
                this.startStrategy(new BlastAttack(this))
            } else {
                switch(Calc.randomInteger(0, 3)) {
                case 0:
                case 1:
                    this.startStrategy(new Block(2, AIStrategy.NEXT.ATTACK))
                    break
                case 2:
                    this.startStrategy(new Roam(1))
                    break
                default:
                    this.startStrategy(new Idle(2))
                }
            }
        }

        return super.update()
    }
}

/**
 * @typedef {import('../game').default} Game
 */
class BlastAttack extends AIStrategy {
    /**
     * @param {JellyHandler} handler 
     */
    constructor(handler) {
        super(AIStrategy.TYPE.ATTACK)
        this.handler = handler

        this.isActive = false
        this.duration = 2
        this.count = 0
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} character 
     * @returns {AIStrategy.NEXT}
     */
    update(game, character) {
        if(!character.stateIs(DioramaPieceState.ATTACK)) {
            // console.log('AI-Wolf - BeamAttack START')
            character.updateState(DioramaPieceState.ATTACK)
            this.isActive = true
            game.engine.timer.onceAfter(300, () => {
                if (this.isActive) { // in case of abort()
                    this.activateWave(game, character)
                }
            })
            return AIStrategy.NEXT.CONTINUE
        } else if (this.isActive) {
            if (this.count < this.duration) {        
                this.count++
                // console.log('AI-Wolf - BeamAttack IN PROGRESS')
                return AIStrategy.NEXT.CONTINUE
            } else {
                // console.log('AI-Wolf - BeamAttack DONE')
                return AIStrategy.NEXT.MOVE
            }
        } else {
            // console.log('AI-WOLF - BEAM NOT ACTIVE')
            return AIStrategy.NEXT.MOVE
        }
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} character 
     */
    abort(game, character) {
        this.removeWave(character, game)
        character.updateState(DioramaPieceState.IDLE)
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} character 
     */
    activateWave(game, character) {
        /**
         * @type {PIXI.AnimatedSprite}
         */
        const wave = game.engine.makeAnimatedSprite('projectiles', 'projectile_wave') // TODO should this be created once for the character or on a per-attack basis?
        const location = { x: character.location.x, y: (character.location.y - (wave.height / 2)) }
        
        character.wave = wave
        game.diorama.addToSurface(wave, location)

        const player = game.player
        
        wave.gotoAndPlay(0)
        wave.onFrameChange = (frame) => {
            // TODO - export from pixi-common?
            const playerDistance = Math.round(Math.hypot(player.location.x-character.location.x, player.location.y-character.location.y))
            const waveHitDistance = (frame + 1) * Math.round(100  / 8) // 100px radius over 8 frames
            if(playerDistance <= waveHitDistance) {
                if (this.handler.doAttackHitsPlayer()) {
                    this.removeWave(character, game)
                }
            }
            
            if (frame === 7) {
                this.removeWave(character, game)
            }
        }
    }

    removeWave(character, game) {
        /**
         * @type {PIXI.AnimatedSprite}
         */
        const wave = character.wave
        if (wave) {
            wave.onFrameChange = null
            wave.stop()
            const timerId = game.engine.timer.repeatEvery(32, () => {
                wave.alpha -= 0.1
                if (wave.alpha <= 0) {
                    game.engine.timer.cancel(timerId)
                    game.diorama.removeFromSurface(wave)
                    character.wave = null      
                    // wave.alpha = 1 // TODO see above re animated sprite creation time
                }
            })
        }
        this.isActive = false
    }
}