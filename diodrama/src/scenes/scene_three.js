import Scene from './scene'

export default class SceneThree extends Scene {
    /**
     * @returns {[string]}
     */
    get spriteSheets() {
        return ['giant-tree']
    }

    get introTitle() {
        return 'Heart of the forest'
    }

    get introDescription() {
        return 'In the heart of night.'
    }

    /**
     * @returns {PIXI.Sprite}
     */
    get introImage() {
        return this.game.engine.makeSprite('giant-tree', 's3_giant_tree.png')
    }

    initialise() {
        this.spawnPoints = [
            { row: 11, column: 0 },
            { row: 11, column: 10 },
            { row: 1, column: 10 }
        ]

        this.playerStartLocation = { x: 250, y: 10 }

        const tree = this.game.engine.makeSprite('giant-tree', 's3_giant_tree.png')
        this.game.diorama.addFeature(tree, 
            { x: 230, y: 220},
            { collide: { left: 120, right: 60 }, pathBlock: { left: 2, right: 2 } })

        this.features.addRocks([
            { x: 320, y: 378, giant: true },
            { x: 442, y: 378, giant: true, flipped: true },

            { x: 320, y: 308, giant: true },
            { x: 442, y: 308, giant: true, flipped: true }
        ])
        
        this.addForegroundTrees([
            { x: 90, y: 0 }, 
            { x: 410, y: 0 }
        ])
            
        this.features.addGrass([
            { x: 180, y: 230 },
            { x: 180, y: 170 },
            { x: 120, y: 200 },
    
            { x: 250, y: 230 },
            { x: 250, y: 170 },
            { x: 300, y: 200 },
            
            { x: 360, y: 200 },
        ])
    }

    addForegroundTrees(locations) {
        for(let location of locations) {
            const tree = this.game.engine.makeSprite('giant-tree', 's3_foreground_trees.png')
            this.game.diorama.addFeature(tree, location, null)
        }
    }
}