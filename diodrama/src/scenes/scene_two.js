import Scene from './scene'

export default class SceneTwo extends Scene {
    /**
     * @returns {[string]}
     */
    get spriteSheets() {
        return ['pond']
    }

    get introTitle() {
        return 'Forest edge'
    }

    get introDescription() {
        return 'Fate may call\n the keeper to the\n forest.\nBut not yet.'
    }

    /**
     * @returns {PIXI.Sprite}
     */
    get introImage() {
        return this.game.engine.makeSprite('features', 'backdrop_trees.png')
    }

    initialise() {
        this.spawnPoints = [
            { row: 11, column: 0 },
            { row: 11, column: 10 },
            { row: 1, column: 10 }
        ]

        this.playerStartLocation = { x: 250, y: 490 }

        this.features.addBackdropTrees([
            { x: 90, y: 500 }, { x: 240, y: 500 }, { x: 410, y: 500 }
        ])

        this.addPond({ x: 248, y: 180})

        this.features.addGrass([
            { x: 50, y: 20 },
            { x: 100, y: 50 },
            { x: 100, y: 120 },

            { x: 400, y: 0 },
            { x: 460, y: 0 }
        ])
        
        this.features.addTrees([
            { x: 20, y: 400, color: 'green' },
            { x: 100, y: 400, color: 'green' }
        ])

        this.features.addSticks([
            { x: 400, y: 20 }, 
            { x: 440, y: 20 }
        ])

        this.features.addGraves([
            { x: 426, y: 232 },
            { x: 478, y: 232 },
            { x: 426, y: 310 },
            { x: 478, y: 310 },
            { x: 426, y: 388 },
            { x: 478, y: 388 }
        ])

        const blockY = 100
        this.features.addBlocks([
            { x: 40, y: blockY + 42 },
            { x: 60, y: blockY + 60 },
            { x: 80, y: blockY + 80 },
            { x: 100, y: blockY + 100 }
        ])
    }

    addPond(location) {
        const leftX = -58
        const rightX = 70
        const bottomY = -50
        const topY = 66
        
        const water = this.game.engine.makeAnimatedSprite('pond', 'pond_water')
        water.width = 130
        water.height = 120
        this.game.diorama.addToSurface(water, { x: location.x, y: (location.y - 40)})
        water.gotoAndPlay(0)
        water.animationSpeed = 0.02

        const sprites = []
        

        // Horizontal
        let x = leftX
        sprites.push(this.pondWall(0, x, bottomY))   // bottom left
        sprites.push(this.pondWall(6, x, topY))      // top left
        x += 32
        sprites.push(this.pondWall(1, x, bottomY))
        sprites.push(this.pondWall(8, x, topY))
        x += 32
        sprites.push(this.pondWall(2, x, bottomY))
        sprites.push(this.pondWall(9, x, topY))
        x += 32
        sprites.push(this.pondWall(2, x, bottomY))
        sprites.push(this.pondWall(8, x, topY))
        x += 32
        sprites.push(this.pondWall(3, x, bottomY))  // bottom right
        sprites.push(this.pondWall(7, x, topY))     // top right

        // Vertical
        let y = bottomY + 32
        sprites.push(this.pondWall(4, (leftX - 4), y))
        sprites.push(this.pondWall(5, (rightX + 4), y))
        y += 22
        sprites.push(this.pondWall(4, (leftX - 8), y))
        sprites.push(this.pondWall(5, (rightX + 8), y))
        y += 22
        sprites.push(this.pondWall(4, (leftX - 8), y))
        sprites.push(this.pondWall(5, (rightX + 8), y))
        y += 22
        sprites.push(this.pondWall(4, (leftX - 4), y))
        sprites.push(this.pondWall(5, (rightX + 4), y))
        

        this.game.diorama.addFeatureArea(
            sprites, 
            location, 
            { 
                collide: { left: 90, right: 100, above: 80, below: 60 }, 
                pathBlock: { left: 1, right: 2, above: 1, below: 1 } 
            })
    }

    pondWall(index, x, y) {
        return {
            sprite: this.game.engine.makeSprite('pond', `pond_wall_${index}.png`),
            x: x, y: y
        }
    }
}