import * as PIXI from 'pixi.js'

/**
 * @typedef {import('../engine').default} Engine
 */
export default class VerticalContainer extends PIXI.Container {
    /**
     * 
     * @param {import('../../@types').HorizontalContainerConfig} config 
     * @param {Engine} engine
     */
    constructor(config, engine) {
        super()
        this.config = config
        this.view = engine.view

        this.size = this.view.calculateContainerSize(config.size) // calculateVerticalContainerSize(config.size)
        this.visibleSize = this.size // TODO - yuck, visibleSize is not in @types/index.d.ts

        this.view.alignTo(this, config.position)

        this.positions = []
        let y = 0
        for(let p of config.positions) {
            this.positions.push({
                width: this.size.width,
                height: (p.height) ? p.height : 0,
                y: y,
                sprite: null
            })
            y += p.height
        }

        if (config.background) {
            const bg = engine.makeSprite(config.background.spriteSheet, config.background.sprite)

            let hScale = 1
            if (bg.width !== this.size.width) {
                hScale = this.size.width / bg.width
            }
            let vScale = 1
            if (bg.height !== this.size.height) {
                vScale = this.size.height / bg.height
            }
            const scale = (hScale > vScale) ? hScale : vScale

            if (scale !== 1) {
                // TODO - this results in decimals in the sprite width/height. 
                // Should we Math.floor() the width/height?
                bg.scale.set(scale, scale)
                // console.log(`VerticalContainer.display() background scale:${scale} hScale:${hScale} vScale:${vScale}`)
            }

            bg.x = this.visibleSize.width / 2
            bg.y = this.visibleSize.height / 2
            this.addChild(bg)
        }

        // this._showDebug(engine)
    }

    /**
     * 
     * @param {number} position
     * @param {PIXI.DisplayObject} object 
     */
    setPosition(position, object, centerAnchored = true, alignVertical = null, alignHorizontal = null) {
        position = this.positions[position]

        // console.log(`VerticalContainer.setPosition() w:${object.width} h:${object.height} into w:${position.width} h:${position.height}`)

        let scale = 1
        if (object.width > this.size.width) {
            scale = this.size.width / object.width
        }
        if (object.height > position.height) {
            const vScale = position.height / object.height
            if (vScale < scale) {
                scale = vScale
            }
        }

        if (scale !== 1) {
            // TODO - this results in decimals in the sprite width/height. 
            // Should we Math.floor() the width/height?
            object.scale.set(scale, scale) 
            // console.log(`VerticalContainer.setPosition() sW:${sprite.width} sH:${sprite.height} => scale:${scale}`)
        }


        if (centerAnchored) {
            let x = 0 // align left
            let y = position.y + (object.height / 2) // align top

            switch(alignVertical) {
            case 'center':
                y = position.y + (position.height / 2)
                break
            case 'bottom':
                y = position.y + position.height - (object.height / 2)
                break
            default: // align top
            }

            switch(alignHorizontal) {
            case 'center':
                x = (position.width / 2)
                break
            default: // align left
            }

            // console.log(`VerticalContainer.setPosition() pW:${this.size.width} pH:${position.height} sW:${sprite.width} sH:${sprite.height} => x:${x} y:${y}`)

            object.position.set(x, y)
        } else {
            object.position.set(0, position.y)
        }
        this.addChild(object)
        position.sprite = object
    }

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

    get slotCount() {
        return this.config.slots.length
    }

    _showDebug() {
        for(let p of this.positions) {
            const g = this.addChild(new PIXI.Graphics())
            g.lineStyle(1, 0xff0000)
                .drawRect(0, p.y, p.width, p.height)
                .lineStyle(0)
        }

        // const g = this.addChild(new PIXI.Graphics())
        // g.lineStyle(2, 0x0000ff)
        //     .drawRect(0, 0, this.size.width, this.size.height)
        //     .lineStyle(0)
    }
}