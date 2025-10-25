import * as PIXI from 'pixi.js'
import log from './log'
import View from './view'
import ViewPortContainer from './containers/viewport'
import HorizontalContainer from './containers/horizontal'
import VerticalContainer from './containers/vertical'
import Board from './board/board'
import Diorama from './diorama/diorama'
import DPadController from './controls/dpad-controller'
import Button from './controls/button'
import Keyboard from './keyboard'


/**
 * @typedef {import('../@types').TextConfig} TextConfig
 */
export default class Engine {
    /**
     * 
     * @param {HTMLElement} container 
     * @param {TextConfig} defaultTextConfig 
     */
    initialise(container, defaultTextConfig) {
        this.defaultTextConfig = defaultTextConfig

        this.view = new View(container)
        this.timer = new Timer() // this.view.app)
    }

    async load(spriteSheets) {
        /* TODO - MultiPack is not supported, see
        
            https://github.com/pixijs/pixi.js/pull/6773/files
            https://github.com/pixijs/pixi.js/issues/6101
            https://github.com/djmisterjon/ANFT/blob/e4002fab0428331fa5c5e844f1e9426a2795c5ec/js/game/global/loaders.js#L398

            // PIXI.Loader.registerPlugin(SpriteSheetLoader)
        */
        const textConfig  = Object.assign({}, this.defaultTextConfig)
        textConfig.align = 'center'

        const loadingText = this.view.makeText('Loading', textConfig)
        this.view.center(loadingText)
        this.view.add(loadingText)

        const loader = PIXI.Loader.shared
        for (let spriteSheet of spriteSheets) {
            if(this.resources && this.resources[spriteSheet]) {
                // log.debug(`Engine.load() already loaded spriteSheet:${spriteSheet}`)
            } else {
                loader.add(spriteSheet, this.view.spriteSheetPath(spriteSheet))
            }
        }

        const onProgress = loader.onLoad.add((loader, resource) => { // eslint-disable-line no-unused-vars
            // log.debug(`Engine.load() loaded: ${resource.url}`)
            loadingText.text = `${Math.round(loader.progress)}%`
        })

        const promise = new Promise((resolve, reject) => {
            const onError = loader.onError.add((error, loader, resource) => { // eslint-disable-line no-unused-vars
                onProgress.detach()
                onError.detach()
                log.error(error)
                loadingText.text = 'Error'
                reject(`Could not load ${resource.url}`)
            })

            try {
                loader.load((l, resources) => {
                    // log.debug('Engine.load() done')
                    onProgress.detach()
                    onError.detach()
                    this.resources = resources
                    this.view.remove(loadingText)
                    // loader.onError.detachAll()
                    resolve()
                })
            } catch (error) {
                onProgress.detach()
                onError.detach()
                log.error(error)
                reject(`${error}`)
            }
        })
        return promise
    }

    makeSprite(spriteSheet, spriteName, anchorCenter = true) {
        const texture = this.resources[spriteSheet].textures[spriteName]
        const sprite = new PIXI.Sprite(texture)       
        if (anchorCenter) {
            sprite.anchor.set(0.5, 0.5)
        } else {
            sprite.anchor.set(0, 0)
        }
        return sprite
    }


    makeAnimatedSprite(spriteSheet, animationName, anchorCenter = true) {
        const sheet = this.resources[spriteSheet].spritesheet
        const sprite = new PIXI.AnimatedSprite(sheet.animations[animationName])
        sprite.gotoAndStop(0)
        if (anchorCenter) {
            sprite.anchor.set(0.5, 0.5)
        } else {
            sprite.anchor.set(0, 0)
        }
        return sprite
    }

    /**
     * @param {string} text 
     * @param {TextConfig} textConfig 
     */
    makeText(text, textConfig = null, anchorCenter = true) {
        if(textConfig) {
            if(!textConfig.font) {
                textConfig.font = this.defaultTextConfig.font
            }
            if(!textConfig.colorHex) {
                textConfig.colorHex = this.defaultTextConfig.colorHex
            }
            if(!textConfig.size) {
                textConfig.size = this.defaultTextConfig.size
            }
            return this.view.makeText(text, textConfig, anchorCenter)
        } else {
            return this.view.makeText(text, this.defaultTextConfig, anchorCenter)
        }
    }

    /**
     * @param {import('../@types').BoardConfig} config 
     */
    addBoard(config) {
        this.viewport = new Board(config, this)
        return this.viewport
    }

    /**
     * @param {import('../@types').DioramaConfig} config 
     */
    addDiorama(config) {
        this.viewport = new Diorama(config, this)
        return this.viewport
    }

    /**
     * @param {import('../@types').DPadControllerConfig} config
     * @param {import('../@types').ControllerHandler} handler
     */
    addDPadController(config, handler) {
        this.controller = new DPadController(config, this, handler)
        return this.controller
    }

    /**
     * @param {import('../@types').HorizontalContainerConfig} config
     * @returns {HorizontalContainer}
     */
    addHorizontalContainer(config) {
        const container = new HorizontalContainer(config, this)
        this.view.add(container)
        return container
    }

    /**
     * @param {import('../@types').VerticalContainerConfig} config
     * @returns {VerticalContainer}
     */
    addVerticalContainer(config) {
        const container = new VerticalContainer(config, this)
        this.view.add(container)
        return container
    }

    makeContainer() {
        return new PIXI.Container()
    }

    /**
     * 
     * @param {import('../@types').ButtonConfig} config
     * @returns {Button}
     */
    makeButton(config) {
        return new Button(config)
    }

    /**
     * 
     * @param {PIXI.DisplayObject} object 
     * @param {boolean} centerInView 
     */
    add(object, centerInView = true) {
        this.view.add(object)
        if (centerInView) {
            this.view.center(object)
        }
    }

    remove(object) {
        if (object instanceof ViewPortContainer) {
            if (object.borderContainer) {
                this.view.remove(object.borderContainer)
            }
            this.view.remove(object.container)
        } else {
            this.view.remove(object)
        }
    }

    /**
     * @param {PIXI.DisplayObject|[PIXI.DisplayObject]} object 
     * @param {number} seconds 
     * @returns {Promise}
     */
    fadeIn(object, milliseconds) {
        // TODO - support for arrays of objects

        if(Array.isArray(object)) {
            for(let o of object) {
                o.alpha = 0
            }
        } else {
            object.alpha = 0
        }

        const increment = 1 / (milliseconds / 16)
        // console.log(`Engine.fadeIn() milliseconds:${milliseconds} increment:${increment}`)
        const promise = new Promise((resolve) => {
            let alpha = 0
            const timerId = this.timer.everyFrame(() => {
                alpha += increment
                if (alpha > 1) {
                    alpha = 1
                }
                if(Array.isArray(object)) {
                    for(let o of object) {
                        o.alpha = alpha
                    }
                } else {
                    object.alpha = alpha
                }
                if (alpha === 1) {
                    this.timer.cancel(timerId)
                    resolve()
                }
            })
        })
        return promise
    }

    /**
     * @param {PIXI.DisplayObject|[PIXI.DisplayObject]} object 
     * @param {number} milliseconds 
     * @returns {Promise} 
     */
    fadeOut(object, milliseconds) {
        const increment = 1 / (milliseconds / 16)
        // console.log(`Engine.fadeOut() seconds:${milliseconds} increment:${increment}`)
        const promise = new Promise((resolve) => {
            let alpha = 1
            const timerId = this.timer.everyFrame(() => {
                alpha -= increment

                // console.log(`Engine.fadeOut() alpha:${alpha}`)

                if (alpha < 0) {
                    alpha = 0
                }
                if(Array.isArray(object)) {
                    for(let o of object) {
                        o.alpha = alpha
                    }
                } else {
                    object.alpha = alpha
                }
                if (alpha === 0) {
                    this.timer.cancel(timerId)
                    resolve()
                }
            })
        })
        return promise
    }

    /**
     * @param {import('../@types').ControllerHandler} handler
     */
    enableKeyboard(handler) {
        if (this.keyboard) {
            this.keyboard.detach()
            this.keyboard = null
        }
        this.keyboard = new Keyboard(handler)
    }

    disableKeyboard() {
        if (this.keyboard) {
            this.keyboard.detach()
            this.keyboard = null
        }
    }

    /**
     * 
     * @param {function} handler 
     */
    interceptKeyboard(handler) {
        if(!this.keyboard) {
            this.keyboard = new Keyboard({ sendCancel: false })
        }
        this.keyboard.intercept(handler)
    }
}

class Timer {
    /**
     * @param {PIXI.Application} app 
     */
    constructor() {
        this.ticker = PIXI.Ticker.shared
        this.items = new Map()

        this.ticker.add(this.tick.bind(this), this)

        // console.log(`Engine.timer() FPS:${this.ticker.FPS}`)
    }

    tick() {
        const elapsedMS = Math.round(this.ticker.elapsedMS) // Important - round to be more exact on increments
        for(let key of this.items.keys()) {
            const item = this.items.get(key)
            item.waited += elapsedMS
            if (item.everyMS) {
                if (item.waited >= item.everyMS) {
                    // TODO: could be made more accurate by %/remainder subtracting the extra few milliseconds
                    //     e.g. if everyMS=100 and item.waited=202 then minus 2 
                    item.callback()
                    item.waited = 0
                    if (item.repeatCount) {
                        item.repeated++
                        if (item.repeated >= item.repeatCount) {
                            this.items.delete(key)        
                        }
                    }
                }
            } else if (item.onceAfterMS) {
                if (item.waited >= item.onceAfterMS) {
                    item.callback()
                    this.items.delete(key)
                }
            } else {
                log.error(`Engine.timer.tick() invalid item ${key}`)
                this.items.delete(key)
            }
        }
    }

    everyFrame(callback) {
        return this.repeatEvery(17, callback) // Math.round(1000/60) - 60 FPS
    }

    /**
     * @param {number} everyMS
     * @param {function} callback
     * @param {number} repeatCount 
     * @returns {string}
     */
    repeatEvery(everyMS, callback, repeatCount = null) {
        const key = this._getTimerKey()
        const item = {
            everyMS: everyMS,
            waited: 0,
            callback: callback,
            repeatCount: repeatCount,
            repeated: 0
        }
        this.items.set(key, item)

        return key
    }
    
    /**
     * @param {number} waitMS 
     * @param {function} callback 
     */
    onceAfter(waitMS, callback) {
        const key = this._getTimerKey()
        const item = {
            onceAfterMS: waitMS,
            waited: 0,
            callback: callback
        }
        this.items.set(key, item)
        return key
    }

    cancel(key) {
        const item = this.items.get(key)
        if (item) {
            this.items.delete(key)
            // console.log(`Engine.timer.cancel() OK ${key}`)
        } else {
            log.debug(`Engine.timer.cancel() could not find timer:${key}`)
        }
    }

    cancelAll() {
        if(this.items.size > 0) {
            log.debug(`Engine.timer.cancelAll() ${this.items.size}`)
        }
        this.items.clear()
    }

    _getTimerKey() {
        let now = Date.now()
        let key = `${now}`
        while (this.items.has(key)) {
            // console.log(`Engine.timer.repeatEvery() key clash ${key}`)
            now++
            key = `${now}`
        }

        // const e = new Error()
        // console.log(`NEW TIMER KEY: ${key}`)
        // console.log(e)

        return key
    }

    /*
    everyTick(callback) {
        const key = `${Date.now()}`
        this.ticker.add(callback)

        this.keys.set(key, callback)

        return key
    }
    */
}