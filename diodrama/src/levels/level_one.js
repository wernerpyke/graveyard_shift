import SceneOne from '../scenes/scene_one'
import Level from './level'

export default class LevelOne extends Level {
    constructor(game) {
        super(game)

        this.targetDuration = 60000

        this.phases = [
            {
                minSpawnCount: 0,
                maxActiveCharacters: 2,
                minTimeBetweenSpawns: 5000,
                spawnTypes: [ 'ghost', 'ghost', 'jelly', 'ghost', 'jelly' ]
            },
            {
                minSpawnCount: 0,
                maxActiveCharacters: 3,
                minTimeBetweenSpawns: 4000,
                spawnTypes: [ 'ghost', 'jelly', 'jelly', 'ghost', 'jelly' ]
            },
            {
                minSpawnCount: 0,
                maxActiveCharacters: 4,
                minTimeBetweenSpawns: 4000,
                spawnTypes: [ 'jelly', 'ghost' ]
            },
            {
                minSpawnCount: 1,
                maxActiveCharacters: 4,
                minTimeBetweenSpawns: 4000,
                spawnTypes: [ 'wolf', 'ghost', 'jelly', 'ghost', 'jelly', 'ghost', 'jelly' ]
            }
        ]

        /*
        this.targetDuration = 60000
        const DEBUG_SPAWN = {
            spawnTypes: [ 'wolf' ], minSpawnCount: 0, maxActiveCharacters: 1, minTimeBetweenSpawns: 1000
        }
        this.phases = [ DEBUG_SPAWN, DEBUG_SPAWN, DEBUG_SPAWN, DEBUG_SPAWN ]
        // */

        this.scene = new SceneOne(game)
    }

    initialise() {
        this.scene.initialise()
        return super.initialise()
    }
}