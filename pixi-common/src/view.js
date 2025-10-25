import * as PIXI from 'pixi.js'
import { Ease } from 'pixi-ease'

import log from './log'

export default class View {
    /**
     * @typedef {PIXI.DisplayObject} PIXIObject
     * @typedef {import('../@types').ContainerSizePreference} ContainerSizePreference
     * @typedef {import('../@types').ContainerPositionPreference} ContainerPositionPreference
     * @typedef {import('../@types').ContainerSize} ContainerSize
     * @typedef {import('../@types').TextConfig} TextConfig
     * 
     * @param {HTMLElement} container 
     */
    constructor(container) {
        this.container = container
        this.width = container.clientWidth
        this.height = container.offsetHeight
        if (this.height === 0) {
            this.height = window.innerHeight
        }

        if (window.devicePixelRatio >= 4) {
            this.resolution = 4
            this.scaleFactor = 1 // (viewHeight / gameHeight)
            this.fontFactor = 1
            this.assetPostfix = '@4x'
        } else if (window.devicePixelRatio >= 3) {
            this.resolution = 3
            this.scaleFactor = 1 // (viewHeight / gameHeight)
            this.fontFactor = 1
            this.assetPostfix = '@3x'
        } else if (window.devicePixelRatio >= 2) {
            this.resolution = 2
            this.scaleFactor = 1 // (viewHeight / gameHeight)
            this.fontFactor = 1
            this.assetPostfix = '@2x'
        } 
        /* else if (window.devicePixelRatio >= 1.75) {
            this.resolution = 1.75
            this.assetPostfix = '@1.75x'
            this.scaleFactor = 1
            this.fontFactor = 1
        } */ 
        else {
            this.resolution = 1
            this.assetPostfix = ''
            this.scaleFactor = 1
            this.fontFactor = 1.2
        }

        // Use the native window resolution as the default resolution
        // will support high-density displays when rendering
        PIXI.settings.RESOLUTION = this.resolution

        // If true PixiJS will Math.floor() x/y values when rendering, stopping pixel interpolation. 
        // Advantages can include sharper image quality (like text) and faster rendering on canvas. 
        // The main disadvantage is movement of objects may appear less smooth.
        PIXI.settings.ROUND_PIXELS = false // set to false to allow smooth camera/viewport scrolling

        /* Do not use
        // Disable interpolation when scaling, will make texture be pixelated
        // PIXI.settings.SCALE_MODE = PIXI.SCALE_MODES.NEAREST
        */

        this.app = new PIXI.Application({
            width: this.width,
            height: this.height,
            antialias: false,    // default: false
            backgroundAlpha: 0, // transparent
            autoDensity: true, // very important, to enable @2x scaling
            resolution: this.resolution
        })
        this.app.renderer.autoResize = true

        for (let child of this.container.children) {
            this.container.removeChild(child)
        }
        this.container.appendChild(this.app.view)
    }

    /**
     * @param {ContainerSizePreference} config 
     * @returns {ContainerSize}
     */
    calculateContainerSize(config) {
        const size = {
            width: config.width,
            height: config.height,
            scaleFactor: 1
        }

        if (this.isPortrait) {
            const maxWidth = Math.floor(this.width * config.portraitWidthPercentage)
            /*
            console.log(`View.calculateContainerSize() PORTRAIT
                width:${size.width} maxWidth:${maxWidth} 
                height:${size.height}`)
            //*/
            if (maxWidth < size.width) {
                size.scaleFactor = maxWidth / size.width

                size.width = maxWidth
                size.height = Math.round(size.height * size.scaleFactor)
            }
        } else {
            const maxHeight = Math.floor(this.height * config.landscapeHeightPercentage)
            /*
            console.log(`View.calculateContainerSize() LANDSCAPE
                width:${size.width}
                height:${size.height} maxHeight:${maxHeight}`)
            //*/
            if (maxHeight > size.width) {
                size.scaleFactor = maxHeight / size.height

                size.height = maxHeight
                size.width = Math.round(size.width * size.scaleFactor)
            }
        }

        // console.log(`View.calculateContainerSize() ${JSON.stringify(size)}`)

        return size
    }

    /**
     * @param {ContainerSizePreference} config 
     */
    calculateHorizontalContainerSize(config) {
        let width = config.width
        if (config.width.visibleBounds) {
            width = config.width.visibleBounds.width
        }

        const size = {
            width: width,
            height: config.height
        }
        return size
    }

    /**
     * @param {ContainerSizePreference} config 
     */
    calculateVerticalContainerSize(config) {
        let height = config.height
        if (config.height.visibleBounds) {
            height = config.height.visibleBounds.height
        }

        const size = {
            width: config.width,
            height: height
        }
        return size
    }

    /**
     * 
     * @param {PIXI.DisplayObject} object 
     */
    center(object) {
        object.position.set((this.width / 2), (this.height / 2))
    }

    /**
     * @param {string} text 
     * @param {TextConfig} config 
     */
    makeText(text, config, anchorCenter = true) {
        const style = { fill: config.colorHex, fontFamily: config.font }
        if (config.size) {
            style.fontSize = config.size
        }
        if(config.align) {
            style.align = config.align
        }
        const result = new PIXI.Text(text, new PIXI.TextStyle(style))
        if (anchorCenter) {
            result.anchor.set(0.5, 0.5)
        }
        return result
    }

    add(sprite) {
        this.app.stage.addChild(sprite)
    }

    remove(child) {
        this.app.stage.removeChild(child)
    }

    /**
     * @param {PIXIObject} object
     * @param {ContainerPositionPreference} position 
     */
    alignTo(object, position) {
        let below = position.below
        if (below) {
            const bounds = below.visibleBounds
            if (bounds) {
                const padding = position.padding ? position.padding : 0

                // console.log(`View.alignTo() BOUNDS below x:${bounds.x} y:${bounds.y} h:${bounds.height} padding:${padding}`)

                object.position.set(bounds.x, (bounds.y + bounds.height + padding))
            } else {
                const below = this.app.stage.getChildByName(position.below, true)
                if(!below) {
                    log.error(`View.alignTo() could not find stage child:${position.below}`)
                    return
                }

                const padding = position.padding ? position.padding : 0

                // console.log(`View.alignTo() CHILD below x:${below.x} y:${below.y} h:${below.height} padding:${padding}`)

                object.position.set(below.x, (below.y + below.height + padding))
            }
        } else {
            const size = object.visibleSize // TODO - yuck, object.visibleSize is not in @types/index.d.ts
            
            /**
             * Important PIXI.Container does not have an anchor point, but since its children are anchored (0.5,0.5)
             * this works. Non-scientific?
             */
            const x = (this.width - size.width) / 2 
            let y = 0
            if (this.isPortrait) {
                y = (this.height - size.height) * position.portraitAtPercentage
            } else {
                y = (this.height - size.height) * position.landscapeAtPercentage
            }
            object.position.set(x, y)
        }
    }

    /**
     * @deprecated
     * @param {PIXI.DisplayObject} sprite 
     * @param {*} location 
     * @param {*} duration 
     * @param {*} options 
     */
    async hopToLocation(
        sprite, 
        location, 
        duration, 
        options = {
            scaleUp: 1.2,
            rotation: 0
        }) {
        const scale = new HopScaleSprite(sprite, options.scaleUp, duration)
        const ease = new Ease({ duration: duration, ease: 'easeInOutQuad' })
        return new Promise(resolve => {
            ease.add(sprite, {  x: location.x, y: location.y, rotation: options.rotation })
                .on('each', () => {
                    scale.update()
                })
                .once('complete', () => { 
                    scale.complete()
                    resolve()
                })
        })
    }

    /**
     * @deprecated
     * @param {PIXI.DisplayObject} sprite 
     * @param {*} location 
     * @param {*} duration 
     * @param {*} options 
     */
    async launchToLocation(
        sprite, 
        location, 
        duration, 
        options = {
            scaleUp: 1.2,
            rotation: 0,
            roll: 0
        }) {
        let easeFunction = 'easeInOutQuad'
        let rollEase = null
        let rollToLocation = null
        if (options.roll > 0) {
            easeFunction = 'easeInQuad'
            rollEase = new Ease({ duration: duration, ease: 'easeOutQuad' })
            rollToLocation = calculateRollToLocation(sprite.position, location, options.roll)
        }

        const scale = new HopScaleSprite(sprite, options.scaleUp, duration)
        const ease = new Ease({ duration: duration, ease: easeFunction })
        return new Promise(resolve => {
            ease.add(sprite, {  x: location.x, y: location.y, rotation: options.rotation })
                .on('each', () => {
                    scale.update()
                })
                .once('complete', () => { 
                    scale.complete()
                    if (rollEase) {
                        rollEase.add(sprite, rollToLocation)
                        rollEase.once('complete', () => {  resolve() })
                    } else {
                        resolve()
                    }
                })
        })
    }

    spriteSheetPath(name) {
        return `assets/${name}${this.assetPostfix}.json`
    }

    deviceInfo() {
        const mobile = PIXI.utils.isMobile
        const result = {
            userAgent: navigator.userAgent,
            formFactor: null,
            manufacturer: null,
            browser: null
        }

        if (mobile.phone) {
            result.formFactor = 'Phone'
        } else if (mobile.tablet) {
            result.formFactor = 'Tablet'
        } else {
            result.formFactor = 'Desktop'
        }

        if (mobile.apple.device) {
            result.manufacturer = 'Apple'
        } else if (mobile.android.device) {
            result.manufacturer = 'Android'
        } else {
            result.manufacturer = 'Other'
        }

        const agent = navigator.userAgent.toLowerCase()
        if (agent.indexOf('chrome') !== -1) {
            result.browser = 'Chrome'
        } else if (agent.indexOf('firefox') !== -1) {
            result.browser = 'Firefox'
        } else if (agent.indexOf('msie') !== -1) {
            result.browser = 'IE'
        } else if (agent.indexOf('edge') !== -1) {
            result.browser = 'IE Edge'
        } else if (agent.indexOf('safari') !== -1) {
            result.browser = 'Safari'
        } else if (agent.indexOf('opera') !== -1) {
            result.browser = 'Opera'
        } else {
            result.browser = 'Other'
        }

        return result
    }

    get isPortrait() {
        return this.height > this.width
    }
}

class HopScaleSprite {
    constructor(sprite, byPercentage, duration) {
        this.sprite = sprite
        const frames = 60 * (duration / 1000) // assumes 60 FPS
        
        this.currentScale = sprite.scale.x
        this.baseScale = sprite.scale.x
        this.maxScale = this.baseScale * byPercentage
        this.scaleIncrement = (this.maxScale - this.baseScale) / (frames / 2)
        this.scaleUp =  true
    }
  
    update() {
        if (this.scaleUp) {
            if (this.currentScale < this.maxScale) {
                this.currentScale += this.scaleIncrement
                if (this.currentScale > this.maxScale) {
                    this.currentScale = this.maxScale
                    this.scaleUp = false
                }
            } else {
                this.scaleUp = false
            }
        } else {
            if (this.currentScale > this.baseScale) {
                this.currentScale -= this.scaleIncrement
                if (this.currentScale < this.baseScale) {
                    this.currentScale = this.baseScale
                }
            }
        }
        this.sprite.scale.x = this.currentScale
        this.sprite.scale.y = this.currentScale
    }

    complete() {
        this.sprite.scale.x = this.baseScale
        this.sprite.scale.y = this.baseScale
    }
}

function calculateRollToLocation(from, to, percentage) {
    const result = { x: to.x, y: to.y }

    const xDistance = Math.round(Math.abs(from.x - to.x) * percentage)
    const yDistance = Math.round(Math.abs(from.y - to.y) * percentage)
    if (to.x < from.x) {
        // console.log('LEFT')
        result.x -= xDistance
    } else if (to.x > from.x) {
        // console.log('RIGHT')
        result.x += xDistance
    }

    if (to.y < from.y) {
        // console.log('UP')
        result.y -= yDistance
    } else if (to.y > from.y) {
        // console.log('DOWN')
        result.y += yDistance
    }
    return result
}