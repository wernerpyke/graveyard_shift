import * as PIXI from 'pixi.js'
import { Viewport } from 'pixi-viewport'

export default class ViewPortContainer {
    /**
     * @param {import('../view').default} view
     * @param {*} sizeConfig
     * @param {*} viewPortSize
     */
    constructor(view, sizeConfig, positionConfig, viewPortSize) {
        this.size = view.calculateContainerSize(sizeConfig)

        // console.log(`ViewPortContainer() viewPortSize:${JSON.stringify(viewPortSize)}`)

        /**
         * @type {PIXI.Container}
         */
        this.container = new PIXI.Container()
        /**
         * @type {PIXI.Container}
         */
        this.borderContainer = null

        /**
         * Use: https://davidfig.github.io/pixi-viewport
         * Alternatively https://github.com/robertcorponoi/pixi-game-camera#readme
         */
        this.viewport = new Viewport({
            screenWidth: this.size.width,
            screenHeight: this.size.height,
            worldWidth: viewPortSize.width,
            worldHeight: viewPortSize.height
            //, interaction: this.view.app.renderer.plugins.interaction // the interaction module is important for wheel to work properly when renderer.view is placed or scaled
        })
        
        /**
         * required to make zIndex work
         * TODO: Re layers, assess https://github.com/pixijs/pixi-layers
         */
        this.viewport.sortableChildren = true

        this.fullFitScale = 1
        this.centerPoint = {
            x: (this.viewport.worldWidth / 2),
            y: (this.viewport.worldHeight / 2)
        }

        this.container.addChild(this.viewport)
        view.add(this.container)
        
        this.container.visibleSize = this.size // TODO - yuck, visibleSize is not in @types/index.d.ts
        view.alignTo(this.container, positionConfig)

        // Mask the non-visible board parts
        var mask = new PIXI.Graphics()
        mask.drawRect(0, 0, this.size.width, this.size.height)
        mask.renderable = true
        mask.cacheAsBitmap = true

        this.container.addChild(mask)
        this.container.mask = mask

        /* Alternative masking method
           this.viewport.filters = [new PIXI.filters.AlphaFilter(1.0)]
           this.viewport.filterArea = new PIXI.Rectangle(0, 0, width, height)
        */
    }

    /**
     * 
     * @param {PIXI.DisplayObject} child 
     */
    addChild(child) {
        this.viewport.addChild(child)
    }

    zoomToFull() {
        this.fullFitScale = this.viewport.findFit(this.viewport.worldWidth, this.viewport.worldHeight)
        this.zoomInScale = this.fullFitScale * 2 // TODO arbitrary?

        /**
         * TODO - bug? This seems to only work correctly for square boards
         * Does it somehow relate to View.calculateContainerSize() ?
         */
        this.viewport.fit()

        // console.log(`ViewPortContainer.zoomToFull() full:${this.fullFitScale} in:${this.zoomInScale}`)
    }

    async zoomInTo(position, zoomScale = null) {
        // console.log(`ViewPortContainer.zoomInTo() x:${position.x} y:${position.y}`)

        const zoomTo = (zoomScale !== null) ? zoomScale : this.zoomInScale

        return new Promise((resolve) => {
            if (this.viewport.scale.x === zoomTo) {
                resolve() // no need to zoom
            }

            this.viewport.addListener('zoomed-end', () => {
                this.viewport.removeListener('zoomed-end')
                resolve()
            })
            this.viewport.animate({ scale: zoomTo, position: position })
        })
    }

    async zoomToScale(scale) {
        return new Promise((resolve) => {
            if (this.viewport.scale.x === scale) {
                resolve() // no need to zoom
            }

            this.viewport.addListener('zoomed-end', () => {
                this.viewport.removeListener('zoomed-end')
                resolve()
            })
            this.viewport.animate({ scale: scale})
        })
    }

    async zoomOutToFull() {
        return new Promise((resolve) => {
            this.viewport.addListener('zoomed-end', () => {
                this.viewport.removeListener('zoomed-end')
                resolve()
            })
            this.viewport.animate({ scale: this.fullFitScale, position: this.centerPoint })
        })
    }

    async panToCenter() {
        return new Promise((resolve) => {
            this.viewport.addListener('zoomed-end', () => {
                this.viewport.removeListener('zoomed-end')
                resolve()
            })
            this.viewport.animate({ position: this.centerPoint })
        })
    }

    /**
     * 
     * @param {PIXI.DisplayObject} object 
     */
    addToBorder(object) {
        if(!this.borderContainer) {
            this.borderContainer = new PIXI.Container()
        }
        this.borderContainer.addChild(object)
    }

    displayBorder() {
        if (!this.borderContainer) {
            console.error('ViewPortContainer.displayBorder() nothing added to border - use addToBorder()')
            return
        }
        this.borderContainer.cacheAsBitmap = true
        this.view.add(this.borderContainer)
    }

    /**
     * 
     * @param {import('pixi.js').DisplayObject} child 
     */
    alignCenter(child) {
        console.log(`ViewPort.alignCenter() w:${child.width} h:${child.height}`)

        const newX = Math.floor((this.viewport.worldWidth - child.width) / 2)
        const newY = Math.floor((this.viewport.worldHeight - child.height) / 2)

        const moved = {
            x: newX - child.position.x,
            y: newY - child.position.y
        }

        child.position.x = newX
        child.position.y = newY

        // console.log(`child:${child.position.x},${child.position.y} w:${child.width} h:${child.height}`)

        return moved
    }

    get visibleBounds() {
        return {
            x: this.container.x,
            y: this.container.y,
            width: this.viewport.screenWidth,
            height: this.viewport.screenHeight
        }
    }
}