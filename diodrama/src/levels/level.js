import Characters from '../diorama/characters'
import { Calc } from 'pixi-common'

/**
 * @typedef {import('../scenes/scene').default} Scene
 */
export default class Level {
    /**
     * 
     * @param {import('../game').default} game 
     */
    constructor(game) {
        this.game = game
        this.characters = new Characters(game)
        
        this.lastSpawnTime = null
        this.lastSpawnPointIndex = -1
        this.lastSpawnTypeIndex = 0
        this.currentPhase = null

        /* config */
        this.targetDuration = 60000
        this.phases = [
            { minSpawnCount: 0, maxActiveCharacters: 1, minTimeBetweenSpawns: 5000, spawnTypes: [ 'ghost' ] },
            { minSpawnCount: 0, maxActiveCharacters: 1, minTimeBetweenSpawns: 5000, spawnTypes: [ 'ghost' ] },
            { minSpawnCount: 0, maxActiveCharacters: 1, minTimeBetweenSpawns: 5000, spawnTypes: [ 'ghost' ] },
            { minSpawnCount: 0, maxActiveCharacters: 1, minTimeBetweenSpawns: 5000, spawnTypes: [ 'ghost' ] }
        ]

        /**
         * @type {Scene}
         */
        this.scene = null
    }

    /**
     * @returns {[string]}
     */
    get spriteSheets() {
        if (!this.scene) {
            console.error('Level.spriteSheets no scene loaded')
        }
        return this.scene.spriteSheets
    }

    initialise() {
        if (!this.scene) {
            console.error('Level.load() no scene loaded')
        }
        return this.characters.addPlayer(this.scene.playerStartLocation)
    }

    start() {
        // console.log('Level.start()')
        this.currentPhase = this.phases[0]
        this.lastSpawnTypeIndex = 0
        this.willSpawnMoreCharacters = true
    }

    end() {
        // console.log(`Level.end() phase:${JSON.stringify(this.currentPhase)}`)
        if (this.currentPhase.bossCharacter) {
            if (this.currentPhase.didSpawnBoss) {
                // console.log('Level.end() boss has spawned')
                this.willSpawnMoreCharacters = false
            } 
            // else {
            //     console.log('Level.end() boss has NOT spawned')
            // }
        } else {
            this.willSpawnMoreCharacters = false
        }
    }

    setPhase(phaseIndex) {
        // console.log(`Level.setPhase() ${phaseIndex}`)
        this.currentPhase = this.phases[phaseIndex]
        this.lastSpawnTypeIndex = 0
        if (this.currentPhase.bossCharacter) {
            this.currentPhase.didSpawnBoss = false
        }
    }

    async spawnCharacters() {
        return new Promise(resolve => {
            const game = this.game
            const hasActiveCharacters = (game.ai.length > 0)

            const phase = this.currentPhase

            if(phase.bossCharacter) {
                if (game.ai.length > 0) {
                    // console.log('Level.spawnCharacters() WAITING FOR BOSS SPAWN')
                    return resolve([])
                } else {
                    // console.log(`Level.spawnCharacters() bossCharacter:${phase.bossCharacter}`)
                    this.currentPhase.didSpawnBoss = true
                    this.willSpawnMoreCharacters = false
                    const character = this.spawnCharacter(phase.bossCharacter)
                    character.isBoss = true
                    return resolve([character])
                }
            }

            if ((game.ai.length) >= phase.maxActiveCharacters) {
                // console.log('Level.spawnCharacters() MAX ACTIVE')
                return resolve([])
            } else if (this.lastSpawnTime) {
                const now = new Date()
                const minTimeHasNotPassed = (now - this.lastSpawnTime) < phase.minTimeBetweenSpawns
                if (minTimeHasNotPassed && hasActiveCharacters) {
                    // console.log('Level.spawnCharacters() MIN TIME')
                    return resolve([])
                }
                this.lastSpawnTime = now
            } else {
                this.lastSpawnTime = new Date()
            }

            const maxSpawnCount = phase.maxActiveCharacters - this.game.ai.length
            let charatersToSpawn = Calc.randomInteger(phase.minSpawnCount, maxSpawnCount)
            if (charatersToSpawn === 0) {
                if (hasActiveCharacters) {
                    return resolve([])
                } else {
                    // console.log('Level.spawnCharacters() NONE TO SPAWN')
                    charatersToSpawn = 1
                }
            }
            
            // console.log(`Level.spawnCharacters() QUEUEING ${charatersToSpawn}`)
            const spawned = []
            for(let i = 0; i < charatersToSpawn; i++) {
                // console.log(`Level.spawnCharacters() QUEUE ${i} of ${charatersToSpawn}`)
                const wait = Calc.randomInteger(500, 2000)
                game.engine.timer.onceAfter(wait, () => {
                    if (this.currentPhase.spawnTypes) {
                        spawned.push(this.spawnNextCharacter())
                        if (spawned.length === charatersToSpawn) {
                            resolve(spawned)
                        }
                    } else {
                        console.log(`Level.spawnCharacters() aborting with ${spawned.length} of ${charatersToSpawn} due to change in phase - start of boss fight`)
                        resolve(spawned)
                    }
                })
            }
        })
    }

    spawnNextCharacter() {
        const spawnTypes = this.currentPhase.spawnTypes
        if (spawnTypes) {
            const spawnType = spawnTypes[this.lastSpawnTypeIndex]
            this.lastSpawnTypeIndex++
            this.lastSpawnTypeIndex %= spawnTypes.length
            return this.spawnCharacter(spawnType)
        } else {
            return null
        }
    }

    spawnCharacter(spawnType) {
        const spawnPoints = this.scene.spawnPoints
        let i = Calc.randomInteger(0, (spawnPoints.length - 1))
        if (i === this.lastSpawnPointIndex) {
            i++
            i %= spawnPoints.length
        }
        this.lastSpawnPointIndex = i
        const spawnPoint = spawnPoints[i]

        if (Array.isArray(spawnType)) {
            const i = Calc.randomInteger(0, (spawnType.length-1))
            spawnType = spawnType[i]
        }
        
        return this.spawnCharacterType(spawnType, spawnPoint)
    }

    spawnCharacterType(spawnType, spawnPoint) {
        switch (spawnType) {
        case 'ghost':
            return this.characters.addGhost(spawnPoint)
        case 'wolf':
            return this.characters.addWolf(spawnPoint)
        case 'jelly':
            return this.characters.addJelly(spawnPoint)
        case 'kite':
            return this.characters.addKite(spawnPoint)
        case 'star':
            return this.characters.addStar(spawnPoint)
        default:
            console.error(`Level.spawn() invalid spawnType:${spawnType}`)
            return this.characters.addGhost(spawnPoint)
        }
    }
}