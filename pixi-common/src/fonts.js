import WebFont from 'webfontloader'
import log from './log'

export default class Fonts {
    async initialise(fonts) {
        return new Promise((resolve, reject) => {
            WebFont.load({
                google: {
                    families: fonts
                },
                active: () => { resolve() },
                fontinactive: (font) => {
                    log.error(`fonts.initialise() could not load ${font}`)
                    reject(`Could not load ${font}`)
                },
                inactive: () => {
                    log.error('fonts.initialise() could not load fonts')
                    reject('Could not load fonts')
                }
            })
        })
    }
}

