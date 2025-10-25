import * as PIXI from 'pixi.js'
import Calc from '../calc'
import ViewPortContainer from '../containers/viewport'

import BoardPiece from './piece'
import BoardTouch from './touch'
// import log from '../log'

const BORDER = 0x9e9a86 // 0x626b6d

/**
 * @typedef {import('../engine').default} Engine
 * @typedef {import('../../@types').BoardLocation} BoardLocation
 */
export default class Board extends ViewPortContainer {
    /**
     * 
     * @param {import('../../@types').BoardConfig} config 
     * @param {Engine} engine
     */
    constructor(config, engine) {
        const viewPortSize = {
            width: (config.tiles.size * config.rows),
            height: (config.tiles.size * config.columns)
        }
        super(engine.view, config.size, config.position, viewPortSize)

        this.view = engine.view
        this.config = config
        this.boardMovableZone = {
            from: { row: 1, column: 1 },
            to: { row: config.rows, column: config.columns }
        }

        // Movement distances/times
        this.maxMoveDistance = this.calculateDistance({ x: 0, y: 0 }, {x: this.size.width, y: this.size.height})
        this.maxMoveDuration = 1000

        this.buildFloorTiles(engine)
        this.buildBorder(engine)
    }

    /**
     * @param {PIXI.Sprite} sprite
     * @param {BoardLocation} location
     * @returns {BoardPiece}
     */
    add(sprite, location, layer = Board.LAYERS.FEATURES) {
        const piece = new BoardPiece(sprite, this.boardMovableZone)
        piece.location = location
        
        location = this.centerOfLocation(piece.location)
        
        sprite.position.set(location.x, location.y)

        sprite.zIndex = layer
        this.viewport.addChild(sprite)

        // log.debug(`Board.add() ${piece.describe()}`)

        return piece
    }

    /**
     * @param {BoardLocation} location 
     * @param {PIXI.Sprite} sprite
     */
    highlight(location, sprite) {
        sprite.zIndex = Board.LAYERS.LOCATION_HIGHLIGHT
        if(!sprite.BOARD_ADDED_HIGHLIGHT) { // yuck, no other way of checking whether it has been added yet
            this.viewport.addChild(sprite)
            sprite.BOARD_ADDED_HIGHLIGHT = true
        }
        location = this.centerOfLocation(location)
        sprite.position.set(location.x, location.y)
    }

    remove(sprite) {
        this.viewport.removeChild(sprite)
        sprite.BOARD_ADDED_HIGHLIGHT = false
    }

    /**
     * 
     * @param {import('../../@types').BoardTouchHandler} handler
     */
    enableTouch(handler) {
        this.touch = new BoardTouch(this, handler)
    }

    disableTouch() {
        this.touch.disable()
        this.touch = null
    }

    /**
     * @param {BoardPiece} piece
     * @param {BoardLocation} toLocation
     * @param {import('../../@types').BoardMoveOptions} options
     */
    async move(piece, toLocation, options = {
        duration: null,
        cameraFollow: false,
        spin: false,
        roll: 0
    }) {
        let rotation = options.spin ? 6 : 0

        const to = this.centerOfLocation(toLocation)        
        const distance = this.calculateDistance(piece.location, to)

        if(!options.duration) {
            options.duration = Math.round((distance / this.maxMoveDistance) * this.maxMoveDuration)
            // console.log(`DISTANCE IS ${distance} ==> ${duration}`)
        }

        let scaleUp = 1.8
        if(distance < (this.maxMoveDistance / 4)) {
            scaleUp = 1.2
        } else if(distance < (this.maxMoveDistance / 2)) {
            scaleUp = 1.4
        }

        if(options.cameraFollow) {
            this.viewport.animate({ position: to, scale: this.zoomInScale, time: options.duration })
        }

        await this.view.launchToLocation(piece.sprite, to, options.duration, {
            scaleUp: scaleUp,
            roll: options.roll,
            rotation: rotation
        })

        if (options.roll > 0) {
            piece.location = this.locationOf(piece.sprite.position)  
        } else {
            piece.location = toLocation
        }

        if(!piece.location) {
            console.log('Board.move() TODO remove slide off')
        }
    }

    /**
     * 
     * @param {BoardLocation} location 
     */
    async zoomInTo(location) {
        location = this.centerOfLocation(location)
        return new Promise((resolve) => {
            this.viewport.addListener('zoomed-end', () => {
                this.viewport.removeListener('zoomed-end')
                resolve()
            })
            this.viewport.animate({ scale: this.zoomInScale, position: location })
        })
    }

    /**
     * 
     * @param {BoardLocation} from 
     * @param {BoardLocation} to 
     */
    calculateAngle(from, to) {
        from = this.centerOfLocation(from)
        to = this.centerOfLocation(to)

        const dy = to.y - from.y
        const dx = to.x - from.x

        let theta = Math.atan2(dy, dx) // range (-PI, PI]
        theta *= 180 / Math.PI // rads to degs, range (-180, 180]
        // if (theta < 0) theta = 360 + theta // range [0, 360)
        return theta + 90
    }

    calculateDistance(from, to, asPercentage = false) {
        if(from.x == null) { /* Since null == undefined is true, the following statements will catch both null and undefined */
            from = this.centerOfLocation(from)
        }
        if(to.x == null) {
            to = this.centerOfLocation(to)
        }

        // console.log(`FROM:${JSON.stringify(from)} TO:${JSON.stringify(to)}`)

        const distance = Math.hypot(to.x-from.x, to.y-from.y)
        if (asPercentage) {
            return distance / this.maxMoveDistance
        }
        return distance
    }

    /**
     * @param {Engine} engine
     */
    buildFloorTiles(engine) {
        const config = this.config
        const size = config.tiles.size
        const floor = new PIXI.Container()
        floor.zIndex = Board.LAYERS.FLOOR

        // let tileIndex = 0

        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.columns; col++) {
                // TODO - add config to disable randomisation
                const tileIndex = Calc.random(0, (config.tiles.sprites.length - 1))
                let tile = config.tiles.sprites[tileIndex]

                tile = engine.makeSprite(config.spriteSheet, tile, false)
                tile.position.set((col * size), (row * size))
                floor.addChild(tile)

                // tileIndex++
                // tileIndex %= config.tiles.sprites.length
            }
        }
        floor.cacheAsBitmap = true
        this.viewport.addChild(floor)
    }

    /**
     * @param {Engine} engine
     */
    buildBorder(engine) {
        const config = this.config.border

        if(config) {
            const container = this.container
            const visibleSize = container.visibleSize
            const spriteSheet = this.config.spriteSheet
        
            // horizontal lines
            const top = engine.makeSprite(spriteSheet, config.horizontal)
            top.anchor.x = 0
            top.scale.x = visibleSize.width / top.width
            top.position.set(container.x, container.y)
            this.view.add(top)

            const bottom = engine.makeSprite(spriteSheet, config.horizontal)
            bottom.anchor.x = 0
            bottom.scale.x = visibleSize.width / bottom.width
            bottom.position.set(container.x, container.y + visibleSize.height)
            this.view.add(bottom)

            // vertical lines
            const left = engine.makeSprite(spriteSheet, config.vertical)
            left.anchor.y = 0
            left.scale.y = visibleSize.height / left.height
            left.position.set(container.x, container.y)
            this.view.add(left)

            const right = engine.makeSprite(spriteSheet, config.vertical)
            right.anchor.y = 0
            right.scale.y = visibleSize.height / right.height
            right.position.set(container.x + visibleSize.width, container.y)
            this.view.add(right)

            // top badge
            const topBadge = engine.makeSprite(spriteSheet, config.topBadge)
            topBadge.position.set(container.x + (visibleSize.width / 2), container.y)
            this.view.add(topBadge)

            // bottom badge
            const bottomBadge = engine.makeSprite(spriteSheet, config.bottomBadge)
            bottomBadge.position.set(container.x + (visibleSize.width / 2), container.y + visibleSize.height)
            this.view.add(bottomBadge)


            // corners
            const ltc = engine.makeSprite(spriteSheet, config.corner)
            ltc.position.set(container.x, container.y)
            this.view.add(ltc)

            const rtc = engine.makeSprite(spriteSheet, config.corner)
            rtc.position.set(container.x + visibleSize.width, container.y)
            this.view.add(rtc)

            const lbc = engine.makeSprite(spriteSheet, config.corner)
            lbc.position.set(container.x, container.y + visibleSize.height)
            this.view.add(lbc)

            const rbc = engine.makeSprite(spriteSheet, config.corner)
            rbc.position.set(container.x + visibleSize.width, container.y + visibleSize.height)
            this.view.add(rbc)
        } else {
            const g = this.container.addChild(new PIXI.Graphics())
            g.lineStyle(5, BORDER).drawRect(0, 0, this.size.width, this.size.height).lineStyle(0)
        }
    }

    centerOfLocation(location) {
        if (location.x) {
            return location
        }

        // Not zero-based
        const x = ((location.column - 1) * this.config.tiles.size) + (this.config.tiles.size / 2)
        const y = ((location.row - 1) * this.config.tiles.size) + (this.config.tiles.size / 2)
        return { x: x, y: y }
    }

    /**
     * @param {{x:number, y:number}} coordinates 
     * @returns {BoardLocation}
     */
    locationOf(coordinates) {
        if ((coordinates.x < 0) || (coordinates.y < 0)) {
            return null
        }

        return {
            column: (Math.floor(coordinates.x / this.config.tiles.size) + 1),
            row: (Math.floor(coordinates.y / this.config.tiles.size) + 1)
        }
    }
}
Board.LAYERS = {
    FLOOR: 1,
    LOCATION_HIGHLIGHT: 2,
    FEATURES: 3,
    OVER: 4
}
Board.locationToZone = (location) => {
    if (location.span) {
        return {
            from: {
                row: location.row - ((location.span - 1) / 2),
                column: location.column - ((location.span - 1) / 2),
            },
            to: {
                row: location.row + ((location.span - 1) / 2),
                column: location.column + ((location.span - 1) / 2)
            }
        }
    } else {
        return {
            from: {
                row: location.row,
                column: location.column,
            },
            to: {
                row: location.row,
                column: location.column
            }
        }
    }
}