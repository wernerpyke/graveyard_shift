import * as PIXI from 'pixi.js'
// Start Yuck! this is required to make the WebPack/parcel import/require to work
global.PIXI = PIXI // eslint-disable-line no-undef
require('pixi-projection') // eslint-disable-line no-undef
// End Yuck

import Calc from '../calc'
import ViewPortContainer from '../containers/viewport'
import DioramaPlayer from './player'
import DioramaCamera from './camera'
import DioramaFeature from './feature'
import DioramaPiece from './piece' // eslint-disable-line no-unused-vars
import DioramaCharacter from './character'

import Pathfinder from '../pathfinding/pathfinder'

const BORDER = 0xcccccc // 0x9e9a86 // 0x626b6d

/**
 * @typedef {import('../engine').default} Engine
 * @typedef {import('../../@types').DioramaPoint} DioramaPoint
 * @typedef {import('../../@types').DioramaGridLocation} DioramaGridLocation
 * @typedef {import('../../@types').DioramaCollisionConfig} DioramaCollisionConfig
 * @typedef {import('../../@types').DioramaFeatureGridConfig} DioramaFeatureGridConfig
 * @typedef {import('../../@types').DioramaAnimationConfig} DioramaAnimationConfig
 * @typedef {import('../../@types').DioramaPieceHandler} DioramaPieceHandler
 * @typedef {import('../../@types').DioramaPieceState} DioramaPieceState
 * 
 */
export default class Diorama extends ViewPortContainer {
    /**
     * @param {import('../../@types').DioramaConfig} config 
     * @param {Engine} engine
     */
    constructor(config, engine) {
        super(
            engine.view, 
            config.size, 
            config.position, 
            config.size) // viewPortSize == screen size
        
        this.engine = engine
        this.view = engine.view
        this.config = config

        this.surfaceSize = config.surface

        const cellWidth = Math.round(this.surfaceSize.width / this.config.surface.columns)
        const cellHeight = Math.round(this.surfaceSize.height / this.config.surface.rows)
        // layers
        this.zIndexes = []
        let rowZIndex = (this.config.surface.rows * 2) + 1 // TODO the +1 allows for a backdrop (used by the phases moon)
        for(let i = 0; i < this.config.surface.rows; i++) {
            const y = (cellHeight + (i * cellHeight))
            const midY = y - (cellHeight / 2)
            this.zIndexes.push({
                y: y,
                midY: midY,
                zoomScale: null,
                zIndex: rowZIndex
            })
            rowZIndex -= 2
        }

        // grid and pathfinding
        this.grid = {
            cellWidth: cellWidth,
            cellHeight: cellHeight
        }
        this.pathfinder = new Pathfinder(this.config.surface.rows, this.config.surface.columns)

        // pieces and features
        /**
         * @type {[DioramaCharacter]}
         */
        this.characters = []
        this.features = []

        this.buildSurface(engine) // must be before camera is created
        this.buildBorder(engine)

        // movement
        this.camera = new DioramaCamera(this)
        this.moveXAdjust = this.surfaceSize.width / 2 * -1 // horizontal axis is 0.5 anchorered
        this.maxMoveDistance = Calc.distance({ x: 0, y: 0}, { x: this.surfaceSize.width, y: this.surfaceSize.height })
        this.maxMoveDuration = 2000
        this.minMoveDuration = 1000 // TODO - this is weird, when set to (1000 / 2) then the timing is correct.

        this.maxMovePixelsPerFrame = Math.round(this.maxMoveDistance / (this.minMoveDuration / 60)) // 60 FPS
    }

    zoomToFull() {
        super.zoomToFull()

        const layerZoomIncrement = (this.zoomInScale - this.fullFitScale) / (this.zIndexes.length - 1)
        for(let i = 0; i < this.zIndexes.length; i++) {
            const position = this.zIndexes[i]
            position.zoomScale = this.fullFitScale + (layerZoomIncrement * i)
        }

        this.camera.locateToFullZoom(this.surfaceCenter, this.fullFitScale, this.zIndexes)
    }

    enableMovement() {
        this.movementTimer = this.engine.timer.everyFrame(() => {
            this._updatePieces()
        })
    }

    disableMovement() {
        if (this.movementTimer) {
            this.engine.timer.cancel(this.movementTimer)
            this.movementTimer = null
        }
    }

    /**
     * @param {PIXI.AnimatedSprite} sprite 
     * @param {DioramaGridLocation} location
     * @param {{ move: number, attack: number}} speed
     * @param {DioramaAnimationConfig} animation
     * @param {DioramaPieceHandler} handler
     * @returns {DioramaPlayer}
     */
    addPlayer(sprite, location, speed, animation, handler) {
        this.gridToLocation(location)

        sprite.convertTo2d()
        sprite.proj.affine = PIXI.projection.AFFINE.AXIS_X
        sprite.anchor.set(0.5, 1.0)

        const x = location.x + this.moveXAdjust
        const y = location.y * -1
        sprite.position.set(x, y)

        sprite.zIndex = this.calcRowZIndex(location)
        this.projector.addChild(sprite)
        
        const collisionConfig = {
            horizontal: Math.round(sprite.width / 2),
            vertical: Math.round(this.surfaceSize.height / this.config.surface.rows / 2)
        }

        const movementDistance = speed.move * this.maxMovePixelsPerFrame
        const innerPadding = this.config.surface.innerBorderWidth
        const movementConfig = {
            distance: movementDistance,
            stepCount: 10,
            attackSpeedMultiplier: Math.round(speed.attack / speed.move),
            min: { x: innerPadding, y: 10 },
            max: {
                x: (this.config.surface.width - innerPadding),
                y: (this.config.surface.height - innerPadding)
            }
        }
        
        const player = new DioramaPlayer(
            sprite, 
            location, 
            movementConfig,
            animation,
            collisionConfig,
            handler)

        handler.piece = player

        this.playerPiece = player
        this._linkCameraTo(player)

        // console.log(`Diorama.addPlayer() y:${location.y} zIndex:${sprite.zIndex}`)

        return player
    }

    /**
     * @param {PIXI.AnimatedSprite} sprite 
     * @param {DioramaGridLocation} location
     * @param {{ move: number, attack: number}} speed
     * @param {DioramaAnimationConfig} animation
     * @param {DioramaPieceHandler} handler
     * @returns {DioramaCharacter}
     */
    addCharacter(sprite, location, speed, animation, handler) {
        this.gridToLocation(location)

        sprite.convertTo2d()
        sprite.proj.affine = PIXI.projection.AFFINE.AXIS_X
        sprite.anchor.set(0.5, 1.0)

        const x = location.x + this.moveXAdjust
        const y = location.y * -1
        sprite.position.set(x, y)

        sprite.zIndex = this.calcRowZIndex(location)
        this.projector.addChild(sprite)
        
        const collisionConfig = {
            horizontal: Math.round(sprite.width / 2),
            vertical: Math.round(this.surfaceSize.height / this.config.surface.rows / 2)
        }

        const movementDistance = speed.move * this.maxMovePixelsPerFrame
        const innerPadding = this.config.surface.innerBorderWidth
        const movementConfig = {
            distance: movementDistance,
            stepCount: 10,
            attackSpeedMultiplier: Math.round(speed.attack / speed.move),
            min: { x: innerPadding, y: 10 },
            max: {
                x: (this.config.surface.width - innerPadding),
                y: (this.config.surface.height - innerPadding)
            }
        }
        const character = new DioramaCharacter(
            sprite, 
            location, 
            movementConfig,
            animation,
            collisionConfig,
            handler)

        handler.piece = character

        this.characters.push(character)

        // console.log(`Diorama.addPlayer() y:${location.y} zIndex:${sprite.zIndex}`)

        return character
    }

    /**
     * 
     * @param {DioramaCharacter} piece 
     */
    removeCharacter(piece) {
        let i = 0
        while(i < this.characters.length) {
            if (piece === this.characters[i]) {
                if(piece.sprite.onFrameChange) {
                    piece.sprite.stop()
                    piece.sprite.onFrameChange = null
                }
                this.projector.removeChild(piece.sprite)
                this.characters.splice(i, 1)
            } else {
                i++
            }
        }
    }

    /**
     * @param {PIXI.Sprite} sprite 
     * @param {DioramaPoint} location
     * @param {DioramaFeatureGridConfig} gridConfig
     */
    addFeature(sprite, location, gridConfig = null) {
        sprite.convertTo2d()
        sprite.proj.affine = PIXI.projection.AFFINE.AXIS_X
        sprite.anchor.set(0.5, 1.0)
        
        const x = location.x + this.moveXAdjust
        const y = location.y * -1
        sprite.position.set(x, y)

        sprite.zIndex = this.calcRowZIndex(location)
        this.projector.addChild(sprite)

        if (!gridConfig) {
            return new DioramaFeature(sprite, location, null)
        }

        const collision = {
            from: {
                x: (gridConfig.collide.left * -1),
                y: ((this.grid.cellHeight / 2) * -1) // always half a cell below to align with zIndexes
            },
            to: {
                x: gridConfig.collide.right,
                y: (this.grid.cellHeight / 2) // always 1/2 cell above
            }
        }

        const pathBlock = this.calcPathfindingCells(location, gridConfig.pathBlock)
        
        // console.log(`Diorama.addFeature() x:${location.x} y:${location.y} zIndex:${sprite.zIndex} pathBlock:${JSON.stringify(pathBlock)}`)

        for(let row = pathBlock.from.row; row <= pathBlock.to.row; row++) {
            for(let column = pathBlock.from.column; column <= pathBlock.to.column; column++) {
                // console.log(`PATHFINDING BLOCKS row:${row} column:${column}`)
                this.pathfinder.block(row, column)
            }
        }

        const feature = new DioramaFeature(sprite, location, collision)
        this.features.push(feature)
        return feature
    }

    /**
     * @param {[PIXI.Sprite]} sprites 
     * @param {DioramaPoint} location
     * @param {DioramaFeatureGridConfig} gridConfig
     */
    addFeatureArea(sprites, location, gridConfig) {
        for(let s of sprites) {
            const sprite = s.sprite
            const spriteLocation = { x: location.x + s.x, y: location.y + s.y }

            sprite.convertTo2d()
            sprite.proj.affine = PIXI.projection.AFFINE.AXIS_X
            sprite.anchor.set(0.5, 1.0)
            const x = spriteLocation.x + this.moveXAdjust
            const y = spriteLocation.y * -1
            sprite.position.set(x, y)

            sprite.zIndex = this.calcRowZIndex(spriteLocation)
            this.projector.addChild(sprite)
        }

        const collision = {
            from: {
                x: gridConfig.collide.left * -1,
                y: gridConfig.collide.below * -1
            },
            to: {
                x: gridConfig.collide.right,
                y: gridConfig.collide.above
            }
        }

        const xDistance = Math.abs(collision.from.x) + Math.abs(collision.to.x)
        const yDistance = Math.abs(collision.from.y) + Math.abs(collision.to.y)

        sprites.minCollideDistance = (xDistance > yDistance) ? xDistance : yDistance

        const pathBlock = this.calcPathfindingCells(location, gridConfig.pathBlock)

        for(let row = pathBlock.from.row; row <= pathBlock.to.row; row++) {
            for(let column = pathBlock.from.column; column <= pathBlock.to.column; column++) {
                // console.log(`PATHFINDING BLOCKS row:${row} column:${column}`)
                this.pathfinder.block(row, column)
            }
        }

        const feature = new DioramaFeature(sprites, location, collision)
        this.features.push(feature)

        return feature
    }

    /**
     * @param {PIXI.Sprite} sprite 
     * @param {DioramaPoint} location
     */
    addToSurface(sprite, location) {
        sprite.convertTo2d()
        sprite.anchor.set(0.5, 1.0)

        const x = location.x + this.moveXAdjust
        const y = location.y * -1
        sprite.position.set(x, y)
        this.projector.addChild(sprite)
    }

    /**
     * @param {PIXI.Sprite} sprite 
     */
    removeFromSurface(sprite) {
        this.projector.removeChild(sprite)
    }

    /**
     * 
     * @param {DioramaFeature} feature 
     */
    removeFeature(feature) {
        if (feature.collision) {
            let foundFeature = false
            for(let i = 0; i < this.features.length; i++) {
                const f = this.features[i]
                if (f === feature) {
                    this.features.splice(i, 0)
                    foundFeature = true
                    break
                }
            }
            if(!foundFeature) {
                console.error('Diorama.removeFeauture() could not find feature in list')
            }
        }
        // TODO - implement for addFeatureArea()
        this.projector.removeChild(feature.sprite)
    }

    /**
     * @param {DioramaPoint} location 
     */
    async moveCameraTo(location) {
        // console.log(`Diorama.moveCameraTo() location:${JSON.stringify(location)}`)
        return new Promise(resolve => {
            this.camera.moveTo(location, () => { resolve() })
        })
    }

    /**
     * @param {DioramaCharacter} piece
     * @param {DioramaGridLocation} location 
     * @returns {boolean}
     */
    characterPathTo(piece, location) {
        const fromRow = Math.floor(piece.location.y / this.grid.cellHeight)
        const fromCol = Math.floor(piece.location.x / this.grid.cellWidth)

        this.locationToGrid(location)

        // console.log(`Diorama.characterPathTo() from:${fromRow}/${fromCol} to:${location.row}/${location.column}`)
        const path = this.pathfinder.find(fromRow, fromCol, location.row, location.column, piece.canMoveDiagonally)

        if(path.length === 0) {
            piece.setPath(path) // clear out the current path
            return false
        }

        for(let step of path) {
            step.x = Math.floor((step.column * this.grid.cellWidth) + (this.grid.cellWidth /2))
            step.y = Math.floor((step.row * this.grid.cellHeight) + (this.grid.cellHeight /2))
        }

        // console.log(JSON.stringify(path, null, 2))
        piece.setPath(path)

        return true
    }

    /**
     * @param {DioramaCharacter} character
     * @param {DioramaGridLocation} location 
     * @returns {boolean}
     */
    characterMoveTo(character, location) {
        this.gridToLocation(location)
        character.moveTo(location)
    }

    /**
     * 
     * @param {DioramaFeature} feature 
     * @param {DioramaPoint} location 
     */
    featureMoveTo(feature, location) {
        // TODO implement for .addFeatureArea()
        const x = location.x + this.moveXAdjust
        const y = location.y * -1
        feature.sprite.position.set(x, y)

        feature.sprite.zIndex = this.calcRowZIndex(location)
    }

    /**
     * 
     * @param {DioramaPoint} location 
     * @param {number} distance 
     */
    charactersWithinDistance(location, distance) {
        const result = []
        for(let piece of this.characters) {
            const d = this.distanceBetween(location, piece.location).pixels
            if (d <= distance) {
                result.push(piece)
            }
        }
        return result
    }

    /**
     * @param {DioramaPieceState} state 
     * @returns {[DioramaCharacter]}
     */
    charactersWithState(state) {
        const result = []
        for(let character of this.characters) {
            if (character.state === state) {
                result.push(character)
            }
        }
        return result
    }

    get characterCount() {
        return this.characters.length
    }

    /**
     * @param {DioramaGridLocation} fromLocation
     * @param {DioramaGridLocation} toLocation 
     * @returns {number}
     */
    distanceBetween(fromLocation, toLocation) {
        this.locationToGrid(fromLocation)
        this.locationToGrid(toLocation)

        const distance = Calc.distance(fromLocation, toLocation)
        const rows = Math.abs(fromLocation.row - toLocation.row)
        const columns = Math.abs(fromLocation.column - toLocation.column)

        if (rows === 0) {
            // console.log(`Diorama.distanceBetween() rows:${rows} columns:${columns} => ${columns}`)
            return {
                pixels: distance,
                gridCells: columns
            }
        } else if (columns === 0) {
            // console.log(`Diorama.distanceBetween() rows:${rows} columns:${columns} => ${rows}`)
            return {
                pixels: distance,
                gridCells: rows
            }
        } else {
            const diagonal = Math.floor(distance / this.grid.cellHeight)
            // console.log(`Diorama.distanceBetween() rows:${rows} columns:${columns} => ${diagonal}`)
            return {
                pixels: distance,
                gridCells: diagonal
            }
        }
    }

    /**
     * @param {DioramaGridLocation} fromLocation
     * @param {DioramaGridLocation} toLocation 
     */
    directionOf(fromLocation, toLocation) {
        this.gridToLocation(fromLocation)
        this.gridToLocation(toLocation)

        return {
            up: fromLocation.y < toLocation.y,
            down: fromLocation.y > toLocation.y,
            left: fromLocation.x > toLocation.x,
            right: fromLocation.x < toLocation.x
        }
    }

    /**
     * @param {DioramaGridLocation} location 
     */
    locationToGrid(location) {
        // Do refresh every time since x/y changes more frequently
        if (location.y) { 
            location.row = Math.floor(location.y / this.grid.cellHeight)
        }
        
        if (location.x) {
            location.column = Math.floor(location.x / this.grid.cellWidth)
        }
    }

    /**
     * @param {DioramaGridLocation} location 
     */
    gridToLocation(location) {
        if(location.x === undefined) {
            location.x = Math.floor((location.column * this.grid.cellWidth) + (this.grid.cellWidth /2))
        }
        if(location.y === undefined) {
            location.y = Math.floor((location.row * this.grid.cellHeight) + (this.grid.cellHeight /2))
        }
    }

    /* ===================== */

    /**
     * 
     * @param {DioramaPiece} piece 
     */
    _linkCameraTo(piece) {
        for(let piece of this.characters) {
            piece.cameraFollows = false // only one piece can be linked to the camera
        }
        this.camera.setMovementConfig(piece.movement)
        piece.cameraFollows = true
    }

    _updatePieces() {
        let updatedCamera = this._updatePiece(this.playerPiece) // player gets preference

        for(let piece of this.characters) {
            this._updatePiece(piece)
        }

        if (this.camera.isMoving && (!updatedCamera)) {
            this.camera.updateMovement(null)
        }
    }

    /**
     * 
     * @param {DioramaPiece} piece 
     */
    _updatePiece(piece) {
        const location = piece.update(this.features)
        if (location) {
            const x = location.x + this.moveXAdjust
            const y = location.y * -1
            piece.sprite.position.set(x, y)
            const zIndex = this.calcRowZIndex(location)
            if (zIndex !== piece.sprite.zIndex) { // only set it if it changes to avoid sorting each frame
                piece.sprite.zIndex = zIndex
            }

            if (piece.cameraFollows) {
                // console.log(`DIORAMA camera ${location.debug} to x:${location.x} from:${this.camera.destination.x}`)
                this.camera.updateMovement(location) // piece.location)
                return true
            }
        }
        return false
    }

    /**
     * @param {DioramaPoint} location 
     */
    calcRowZIndex(location) {
        for(let row of this.zIndexes) {
            if (location.y < row.y) {
                if (location.y > row.midY) {
                    return (row.zIndex - 1)
                } else {
                    return row.zIndex
                }
            }
        }
        return 1
    }

    /**
     * @param {DioramaPoint} location
     * @param {{ left: number, right: number, above?: number, below?: number}} pathBlock
     */
    calcPathfindingCells(location, pathBlock) {
        const row = Math.floor(location.y / this.grid.cellHeight)
        const col = Math.floor(location.x / this.grid.cellWidth)

        let minRow = row
        let maxRow = row
        let minCol = col - pathBlock.left
        let maxCol = col + pathBlock.right
        minCol = (minCol > 0) ? minCol : 0
        maxCol = (maxCol < this.config.surface.columns) ? maxCol : (this.config.surface.rows - 1)

        if(pathBlock.above) {
            maxRow += pathBlock.above
        }
        if (pathBlock.below) {
            minRow -= pathBlock.below
        }

        return {
            from: { row: minRow, column: minCol },
            to: { row: maxRow, column: maxCol } 
        }
    }

    /**
     * @param {Engine} engine 
     */
    buildBorder(engine) {
        const config = this.config.border
        if (config) {
            const container = this.container
            const visibleSize = container.visibleSize
            const spriteSheet = this.config.spriteSheet

            // horizontal lines
            let hSpriteWidth = engine.makeSprite(spriteSheet, config.horizontal).width
            let spriteCount = Math.floor(visibleSize.width / hSpriteWidth)
            hSpriteWidth = visibleSize.width / spriteCount
            for(let i = 0; i < spriteCount; i++) {
                const x = container.x + (hSpriteWidth * i)

                const top = engine.makeSprite(spriteSheet, config.horizontal)
                top.anchor.x = 0
                top.width = hSpriteWidth
                top.position.set(x, container.y)
                super.addToBorder(top)

                const bottom = engine.makeSprite(spriteSheet, config.horizontal)
                bottom.anchor.x = 0
                bottom.width = hSpriteWidth
                bottom.position.set(x, container.y + visibleSize.height)
                super.addToBorder(bottom)
            }

            // vertical lines
            let vSpriteHeight = engine.makeSprite(spriteSheet, config.vertical).height
            spriteCount = Math.floor(visibleSize.height / vSpriteHeight)
            vSpriteHeight = visibleSize.height / spriteCount
            for(let i = 0; i < spriteCount; i++) {
                const y = Math.floor(container.y + (vSpriteHeight * i))

                const left = engine.makeSprite(spriteSheet, config.vertical)
                left.anchor.y = 0
                left.height = vSpriteHeight
                left.position.set(container.x, y)
                super.addToBorder(left)

                const right = engine.makeSprite(spriteSheet, config.vertical)
                right.anchor.y = 0
                right.height = vSpriteHeight
                right.position.set((container.x + visibleSize.width), y)
                super.addToBorder(right)
            }

            // top badge
            if (config.topBadge) {
                const topBadge = engine.makeSprite(spriteSheet, config.topBadge)
                topBadge.position.set(container.x + (visibleSize.width / 2), container.y)
                super.addToBorder(topBadge)
            }

            // bottom badge
            if (config.bottomBadge) {
                const bottomBadge = engine.makeSprite(spriteSheet, config.bottomBadge)
                bottomBadge.position.set(container.x + (visibleSize.width / 2), container.y + visibleSize.height)
                super.addToBorder(bottomBadge)
            }

            // corners
            const ltc = engine.makeSprite(spriteSheet, config.corner)
            ltc.position.set(container.x, container.y)
            super.addToBorder(ltc)

            const rtc = engine.makeSprite(spriteSheet, config.corner)
            rtc.position.set(container.x + visibleSize.width, container.y)
            super.addToBorder(rtc)

            const lbc = engine.makeSprite(spriteSheet, config.corner)
            lbc.position.set(container.x, container.y + visibleSize.height)
            super.addToBorder(lbc)

            const rbc = engine.makeSprite(spriteSheet, config.corner)
            rbc.position.set(container.x + visibleSize.width, container.y + visibleSize.height)
            super.addToBorder(rbc)

            super.displayBorder()
        } else {
            const border = new PIXI.Graphics()
            border.lineStyle(5, BORDER, 0.5)
                .drawRect(0, 0, this.size.width, this.size.height)
                .lineStyle(0)
            super.addToBorder(border)
            super.displayBorder()
        }
    }

    /**
     * @param {Engine} engine 
     */
    buildSurface(engine) {
        const config = this.config

        const projectionFactor = 0.2
        const width = this.surfaceSize.width
        const height = this.surfaceSize.height
        this.projector = new PIXI.projection.Container2d()
        this.projector.sortableChildren = true

        this.vanishingPoint = {
            x: 0,
            y: (config.surface.height - (config.surface.height * projectionFactor))
        }

        this.surfaceCenter = {
            x: (width / 2), 
            y: (height / 2)
        }

        this.viewport.addChild(this.projector)

        this.surface = engine.makeSprite(config.spriteSheet, config.surface.sprite)
        this.surface.convertTo2d()

        // stretch the surface to match field dimensions
        this.surface.width = width
        this.surface.height = height
        this.surface.anchor.set(0.5, 1)
        this.projector.addChild(this.surface)

        this.projector.proj.setAxisY(this.vanishingPoint, -1)

        this.foundation = engine.makeSprite(config.spriteSheet, config.foundation.sprite)
        this.foundation.anchor.set(0.5, 0)
        this.foundation.width = this.projector.width
        this.viewport.addChild(this.foundation)

        const x = this.centerPoint.x
        let y = this.centerPoint.y + (this.surfaceSize.height / 2) - this.foundation.height
        this.projector.position.set(x, y)

        this.foundation.position.set(x, y)
    }

    showDebugGrid() {
        const width = this.surfaceSize.width
        const height = this.surfaceSize.height
        const colX = Math.round(height / this.config.surface.columns)

        let pathFindingRow = 0
        for(let position of this.zIndexes) {
            const hLine = new PIXI.Sprite(PIXI.Texture.WHITE) 
            hLine.convertTo2d()
            hLine.width = width
            hLine.height = 1
            hLine.anchor.set(0.5,0.5)
            hLine.position.set(0, position.y * -1)
            this.projector.addChild(hLine)

            for(let i = 0; i < this.config.surface.columns; i++) {
                const vLineX = (colX * i) - (width / 2)

                const vLine = new PIXI.Sprite(PIXI.Texture.WHITE)
                vLine.convertTo2d()
                vLine.width = 1
                vLine.height = (height / 4)
                vLine.anchor.set(0.5,0.5)
                vLine.position.set(vLineX, position.y * -1)
                this.projector.addChild(vLine)

                if (this.pathfinder.isBlocked(pathFindingRow, i)) {
                    const dot = new PIXI.Sprite(PIXI.Texture.WHITE)
                    dot.width = 10
                    dot.height = 10
                    dot.tint = 0xff0000
                    dot.convertTo2d()
                    dot.anchor.set(0.5, 0.5)
                    dot.position.set(vLineX + (colX / 2), (position.y - (colX / 2)) * -1)
                    this.projector.addChild(dot)
                }
            }
            pathFindingRow++
        }
    }
}