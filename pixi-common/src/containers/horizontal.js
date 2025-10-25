import * as PIXI from 'pixi.js'

// const BORDER = 0xcccccc // 0x9e9a86 // 0x626b6d

export default class HorizontalContainer extends PIXI.Container {
    /**
     * 
     * @param {import('../../@types').HorizontalContainerConfig} config 
     * @param {import('../engine').default} engine
     */
    constructor(config, engine) {
        super()
        this.config = config
        this.view = engine.view

        this.size = this.view.calculateHorizontalContainerSize(config.size)
        this.view.alignTo(this, config.position)

        this.positions = []
        for(let p of config.positions) {
            this.positions.push({
                width: p.width ? p.width : 0,
                height: this.size.height,
                background: p.background,
                x: 0,
                sprite: null
            })
        }

        // const g = this.addChild(new PIXI.Graphics())
        // g.lineStyle(2, BORDER)
        //     .drawRect(0, 0, this.size.width, this.size.height)
        //     .lineStyle(0)

        this._drawPositions(engine)
    }

    /**
     * 
     * @param {number} position
     * @param {PIXI.DisplayObject} sprite 
     */
    setPosition(position, sprite, centerAnchored = true, alignVertical = null, alignHorizontal = null) {
        // console.log(`HorizontalContainer.setPosition() ${position}`)
        position = this.positions[position]
        if (centerAnchored) {
            let x = position.x + (sprite.width / 2)
            let y = sprite.height / 2 // align top

            if(alignVertical) { // TODO - handle 'center', 'top', 'bottom'
                y = this.size.height / 2
                // console.log(`HorizontalContainer.setPosition() ${alignVertical} th:${this.size.height} h:${sprite.height} y:${y}`)
            }

            if(alignHorizontal) { // TODO - handle 'center', 'top', 'bottom'
                x = position.x + (position.width / 2)
            }

            sprite.position.set(x, y)
        } else {
            sprite.position.set(position.x, 0)
        }
        this.addChild(sprite)
        position.sprite = sprite
    }

    /*
     * @param {number} fromPosition
     * @param {number} toPosition
     
    movePosition(fromPosition, toPosition) {
        const fromSlot = this.positions[fromPosition]
        const toSlot = this.positions[toPosition]
        if (toSlot.sprite) {
            this.removeChild(toSlot.sprite)
            toSlot.sprite = null
        }
        if (fromSlot.sprite) {
            // console.log(`HorizontalContainer.movePosition() from:${fromPosition} to:${toPosition}`)

            const x = toSlot.x + (this.slots.size.width / 2)
            const y = fromSlot.sprite.height / 2    
            fromSlot.sprite.position.set(x, y)
        }
        toSlot.sprite = fromSlot.sprite
        fromSlot.sprite = null
    }
    */

    /**
     * @param {number} position
     */
    clearPosition(position) {
        position = this.positions[position]
        if (position.sprite) {
            this.removeChild(position.sprite)
            position.sprite = null
        }
    }

    clearAll() {
        for(let position of this.positions) {
            if (position.sprite) {
                this.removeChild(position.sprite)
                position.sprite = null
            }
        }
    }

    /**
     * @param {number} position
    highlightPosition(position) {
        position = this.positions[position]
        if (position.sprite) {
            position.sprite.scale.x = 1.2
            position.sprite.scale.y = 1.2
        }
    }
    */

    get slotCount() {
        return this.config.slots.length
    }

    /**
     * @param {Engine} engine 
     */
    _drawPositions(engine) {
        let fillWidth = this.size.width
        let autoWidthCount = 0
        for(let p of this.positions) {
            if (p.width > 0) {
                fillWidth -= p.width
            } else {
                autoWidthCount++
            }
        }

        const positionAutoWidth = fillWidth / autoWidthCount
        // console.log(`HorizontalContainer._drawPositions() ${positionAutoWidth}`)
        for(let p of this.positions) {
            if (p.width <= 0) {
                p.width = positionAutoWidth
            }
        }

        let x = 0
        for(let i = 0; i < this.positions.length; i++) {
            const position = this.positions[i]
            position.x = x

            // const g = this.addChild(new PIXI.Graphics())
            // g.lineStyle(1, 0xff0000).drawRect(position.x, 0, position.width, position.height).lineStyle(0)

            if(position.backgroundSprite) {
                const bg = engine.makeSprite(this.config.background.spriteSheet, position.backgroundSprite)
                bg.position.set(x + (bg.width / 2), (bg.height / 2))
                this.addChild(bg)
            }

            x += position.width
        }
    }
}