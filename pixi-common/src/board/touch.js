export default class BoardTouch {
    /**
     * @param {import('./board').Board} board
     * @param {import('../../@types').BoardTouchHandler} handler
     */
    constructor(board, handler) {
        this.board = board
        this.handler = handler

        // Important - attach the interactions to the ViewPort to account for scaling
        const container = board.viewport

        container.interactive = true
        container.buttonMode = true

        container.on('pointerdown', (event) => { 
            const coordinates = event.data.getLocalPosition(container)
            this.interaction = {
                data: event.data,
                coordinates: coordinates,
                location: this.board.locationOf(coordinates)
            }
            this.handler.selectStarted(this.interaction.location)
        })

        container.on('pointermove', () => { 
            if(!this.interaction) {
                return
            }
            this.interaction.coordinates = this.interaction.data.getLocalPosition(container)
            const location = this.board.locationOf(this.interaction.coordinates)
            if ((location.row !== this.interaction.location.row) || 
                (location.column !== this.interaction.location.column)) {
                this.interaction.location = location

                this.handler.selectMoved(this.interaction.location)
            }
        })

        const endSelect = () => {
            if (this.interaction) {
                this.handler.selectEnded(this.interaction.location)
            }
            this.interaction = null
        }

        container.on('pointerup', endSelect)
        container.on('pointerupoutside', endSelect)
    }

    disable() {
        this.board.viewport.interactive = true
        this.board.viewport.buttonMode = true
        this.board = null
        this.handler = null
    }
}