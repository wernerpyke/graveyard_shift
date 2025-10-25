import Level from './level'
import SceneTwo from '../scenes/scene_two'

export default class LevelTwo extends Level {
    /**
     * 
     * @param {import('../game').default} game 
     */
    constructor(game) {
        super(game)

        this.scene = new SceneTwo(game)

        this.targetDuration = 60000

        this.phases = [
            {
                minSpawnCount: 0,
                maxActiveCharacters: 2,
                minTimeBetweenSpawns: 4000,
                spawnTypes: [ 'wolf', 'jelly', 'jelly', 'wolf', 'ghost' ]
            },
            {
                minSpawnCount: 0,
                maxActiveCharacters: 3,
                minTimeBetweenSpawns: 3000,
                spawnTypes: [ [ 'ghost', 'jelly', 'wolf' ] ]
            },
            {
                minSpawnCount: 1,
                maxActiveCharacters: 4,
                minTimeBetweenSpawns: 3000,
                spawnTypes: [ 'wolf', 'jelly', 'ghost' ]
            },
            {
                bossCharacter: 'star'
            }
        ]

        // const DEBUG_SPAWN = {
        //     spawnTypes: [ 'jelly' ], minSpawnCount: 0, maxActiveCharacters: 2, minTimeBetweenSpawns: 5000
        // }
        // this.phases = [ DEBUG_SPAWN, DEBUG_SPAWN, DEBUG_SPAWN, DEBUG_SPAWN ]
    }

    /**
     * @returns {[string]}
     */
    get spriteSheets() {
        let spriteSheets = ['star']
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