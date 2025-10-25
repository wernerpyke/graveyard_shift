import Scene from './scene'

export default class SceneOne extends Scene {
    get introTitle() {
        return 'Autumn garden'
    }

    get introDescription() {
        return 'Rustling leaves forewarn\n the keeper.\nThe spirits are\n restless tonight.'
    }

    /**
     * @returns {PIXI.Sprite}
     */
    get introImage() {
        return this.game.engine.makeSprite('features', 'red_tree_7.png')
    }

    initialise() {
        this.spawnPoints = [
            { row: 5, column: 3 },
            { row: 10, column: 10 },
            { row: 7, column: 6 }
        ]

        this.playerStartLocation = { x: 250, y: 100 }

        this.features.addFlowers([
            { x: 180, y: 0 },
            { x: 220, y: 20 },

            { x: 100, y: 50 },
            { x: 100, y: 80 },
            { x: 100, y: 150 },

            { x: 300, y: 300 },
            { x: 350, y: 310 },
            { x: 400, y: 350 },
        ])

        this.features.addTrees([
            { x: 420, y: 74},
            { x: 100, y: 400},
            { x: 200, y: 400},
            { x: 30, y: 63}
        ]) 

        this.features.addRocks([
            { x: 90, y: 80, small: true },
            { x: 60, y: 0 },
            { x: 108, y: 100, small: true },
            { x: 120, y: 132 },
            { x: 160, y: 168 }
        ])

        this.features.addGates([
            { x: 400, y: 470, asBackdrop: true }
        ])

        this.features.addLanterns([
            { x: 320, y: 460 },
            { x: 480, y: 460 }
        ])

        this.features.addStatues([
            { x: 408, y: 34 }
        ])

        this.features.addGraves([
            { x: 316, y: 34 },
            { x: 316, y: 110 },
            { x: 408, y: 110 }
        ])
    }
}