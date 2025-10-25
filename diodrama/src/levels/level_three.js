import Level from './level'
import SceneThree from '../scenes/scene_three'

export default class LevelThree extends Level {
    /**
     * 
     * @param {import('../game').default} game 
     */
    constructor(game) {
        super(game)

        this.scene = new SceneThree(game)

        this.targetDuration = 60000

        this.phases = [
            {
                minSpawnCount: 1,
                maxActiveCharacters: 3,
                minTimeBetweenSpawns: 5000,
                spawnTypes: [ 'kite' ]
            },
            {
                minSpawnCount: 1,
                maxActiveCharacters: 6,
                minTimeBetweenSpawns: 4000,
                spawnTypes: [ 'kite', 'kite', 'ghost', 'kite' ]
            },
            {
                minSpawnCount: 2,
                maxActiveCharacters: 8,
                minTimeBetweenSpawns: 4000,
                spawnTypes: [ 'kite', 'ghost', 'kite' ]
            },
            {
                minSpawnCount: 2,
                maxActiveCharacters: 10,
                minTimeBetweenSpawns: 4000,
                spawnTypes: [ 'kite', 'ghost', 'kite' ]
            }
        ]

        /*
        const DEBUG_SPAWN = {
            spawnTypes: [ 'kite' ], minSpawnCount: 0, maxActiveCharacters: 3, minTimeBetweenSpawns: 5000
        }
        this.phases = [ DEBUG_SPAWN, DEBUG_SPAWN, DEBUG_SPAWN, DEBUG_SPAWN ]
        // */
    }

    /**
     * @returns {[string]}
     */
    get spriteSheets() {
        let spriteSheets = ['kite']
        if (this.scene.spriteSheets) {
            spriteSheets = spriteSheets.concat(this.scene.spriteSheets)
        }
        return spriteSheets
    }

    initialise() {
        this.scene.initialise()
        return super.initialise()
    }
}