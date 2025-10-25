import * as PIXI from 'pixi.js'

export declare class Fonts {
    /*async*/ initialise(fonts: Array<string>): Promise<void>
}

export interface TextConfig {
    font?: string
    colorHex?: number
    size?: number
    align?: string
}

export interface ButtonConfig {
    background: PIXI.AnimatedSprite
    content?: PIXI.DisplayObject
    onclick: () => any
}

export interface Button {
    sprite: PIXI.Sprite
}

export declare class Timer {
    everyFrame(callback: () => any): string
    repeatEvery(everyMS: number, callback: () => any, repeatCount?: number): string
    cancel(key: string): void
    cancelAll(): void
    onceAfter(waitMS: number, then: () => any): string
}

export interface ContaintainerConfig {
    slots: number
    size: ContainerSizePreference
    position: ContainerPositionPreference,
    background?: {
        spriteSheet: string
        sprite: string
        fromPosition: number
        toPosition: number
    }
}

export interface VerticalContainerConfig extends ContaintainerConfig {
    positions: [
        {
            height?: number
            backgroundSprite?: string
        }
    ]
}

export interface HorizontalContainerConfig extends ContaintainerConfig {
    positions: [
        {
            width?: number
            backgroundSprite?: string
        }
    ]
}

export declare class HorizontalContainer {
    readonly slotCount: number
    setPosition(position: number, sprite: PIXI.DisplayObject, centerAnchored?: boolean, alignVertical?: string, alignHorizontal?: string): void
    clearPosition(position: number): void
    clearAll(): void
}

export declare class VerticalContainer {
    readonly slotCount: number
    setPosition(position: number, sprite: PIXI.DisplayObject, centerAnchored?: boolean, alignVertical?: string, alignHorizontal?: string): void
    clearPosition(position: number): void
    clearAll(): void
}

export interface VisibleBounds {
    x: number
    y: number
    width: number
    height: number
}

export interface ContainerWithVisibleBounds {
    visibleBounds: VisibleBounds
}

export interface ContainerSizePreference {
    width: number | ContainerWithVisibleBounds
    height: number
    portraitWidthPercentage: number
    landscapeHeightPercentage: number
}

export interface ContainerPositionPreference {
    below?: string | ContainerWithVisibleBounds
    padding?: number
    landscapeAtPercentage?: number
    portraitAtPercentage?: number
}

export interface ContainerSize {
    width: number
    height: number
    scaleFactor: number
}

/*
export declare class View {
    centerText(text: string, textConfig: TextConfig): PIXI.Text
    makeSprite(spriteSheet: string, spriteName: string, anchorCenter: boolean): PIXI.Sprite
    add(sprite: PIXI.DisplayObject): void
    remove(sprite: PIXI.DisplayObject): void
    center(sprite: PIXI.DisplayObject): void
}
*/

export interface ControllerHandler {
    sendCancel: boolean
    up(cancel?:boolean): void
    down(cancel?:boolean): void
    left(cancel?:boolean): void
    right(cancel?:boolean): void
    
    actionOne(cancel?:boolean): void
    actionTwo(cancel?:boolean): void
}

declare class ViewPortContainer implements ContainerWithVisibleBounds {
    readonly container: PIXI.Container
    readonly visibleBounds: VisibleBounds

    addChild(child: PIXI.DisplayObject): void
    alignCenter(child: PIXI.DisplayObject): { x: number, y: number }
    
    zoomToFull(): void
    /* async */ zoomToScale(scale: number): Promise<void>
    /* async */ zoomInTo(position: { x: number, y: number }, zoomScale?: number): Promise<void>
    /* async */ zoomOutToFull(): Promise<void>
    /* async */ panToCenter(): Promise<void>
}

export interface BoardTouchHandler {
    selectStarted(location: BoardLocation): void
    selectMoved(location: BoardLocation): void
    selectEnded(location: BoardLocation): void
}

export interface BoardLocation {
    row: number
    column: number
    span?: number
}

export interface BoardZone {
    from: BoardLocation
    to: BoardLocation
}

export declare class BoardPiece {
    set location(location: BoardLocation)
    get location(): BoardLocation
}

export interface BoardConfig {
    size: ContainerSizePreference
    position: ContainerPositionPreference
    rows: number
    columns: number
    spriteSheet: string
    tiles: {
        size: number
        sprite?: string
        sprites?: [string]
    },
    border?: {
        corner: string
        horizontal: string
        vertical: string
        topBadge: string
        bottomBadge: string
    }
}

export interface BoardMoveOptions {
    duration?: number
    cameraFollow?: boolean
    spin?: boolean
    roll?: number
}

export declare class Board extends ViewPortContainer {
    add(sprite: PIXI.Sprite, location: BoardLocation): BoardPiece
    remove(sprite: PIXI.Sprite): void
    highlight(location: BoardLocation, sprite: PIXI.Sprite): void

    enableTouch(handler: BoardTouchHandler): void
    disableTouch(): void

    /* async */ move(piece: BoardPiece, toLocation: BoardLocation, options?: BoardMoveOptions): Promise<void>
    /* async zoomInTo(location: BoardLocation): Promise<void> */ 

    calculateAngle(from: BoardLocation, to: BoardLocation): number
    calculateDistance(from: BoardLocation, to: BoardLocation, asPercentage?: boolean): number
}

export interface DioramaConfig {
    size: ContainerSizePreference
    position: ContainerPositionPreference
    spriteSheet: string
    surface: {
        sprite: string,
        width: number,
        height: number,
        innerBorderWidth: number
        rows: number,
        columns: number
    },
    foundation: {
        sprite: string
    },
    border?: {
        corner: string
        horizontal: string
        vertical: string
        topBadge?: string
        bottomBadge?: string
    }
}

export interface DioramaPoint {
    x: number
    y: number
}

export interface DioramaGridLocation extends DioramaPoint {
    row?: number
    column?: number
}

/*
export interface DioramaDestination extends DioramaPoint {
    isSet: boolean
    hasArrived: boolean

    set(to: DioramaPoint): void
    update(to: DioramaPoint): void
    clear(): void
    directionFrom(location: DioramaPoint): { left: boolean, right: boolean, up: boolean, down: boolean}
}
*/

export interface DioramaMovementConfig {
    distance: number
    stepCount: number
    attackSpeedMultiplier: number // TODO - this is messy
    min?: DioramaPoint
    max?: DioramaPoint
}

export interface DioramaFeatureGridConfig {
    collide: {
        left: number
        right: number
        above?: number
        below?: number
    }
    pathBlock: {
        left: number
        right: number
        above?: number
        below?: number
    }
}

export interface DioramaCollisionConfig {
    from: DioramaPoint
    to: DioramaPoint
}

export interface DioramaAnimationConfig {
    emerge: { from: number, to: number, speed: number, nextState: string }
    idle: { from: number, to: number, speed: number, loopFrom?: number }
    move: {
        left: { from: number, to: number }
        right: { from: number, to: number }
        up: { from: number, to: number }
        down: { from: number, to: number }
        speed: number
    }
    block: { from: number, to: number, speed: number, loopFrom?: number }
    attack: {
        left: { from: number, to: number }
        right: { from: number, to: number }
        up: { from: number, to: number }
        down: { from: number, to: number }
        speed: number
        deferToHandler: boolean
    },
    damage: { from: number, to: number, speed: number, loopFrom?: number },
    die: { from: number, to: number, speed: number, doNotLoop?: boolean, at?: number }
}

export interface DioramaCollisionConfig {
    horizontal: number
    vertical: number
}

export interface DioramaPiece {
    readonly sprite: PIXI.AnimatedSprite
    readonly location: DioramaPoint
    readonly isMoving: boolean
    readonly canBeHit: boolean

    stop(returnToIdle?: boolean): void
    registerHit(): void
    die(): void

    stateIs(state: DioramaPieceState): boolean
    updateState(state: DioramaPieceState): void
    
    collidesWith(piece: DioramaPiece): boolean
}

export interface DioramaDirection {
    up: boolean
    down: boolean
    left: boolean
    right: boolean
}

export interface DioramaPlayer extends DioramaPiece {
    movement: DioramaDirection
    action: {
        attack: boolean
        block: boolean
    }
}

export interface DioramaCharacter extends DioramaPiece {
    canMoveDiagonally: boolean

    moveTo(location: DioramaPoint): void
}

export interface DioramaFeature {
    location: DioramaPoint
}

export enum DioramaPieceState {
    EMERGE,
    IDLE,
    MOVE,
    BLOCK,
    ATTACK,
    HIT,
    DIE,
    WIN
}

export interface DioramaPieceHandler {
    piece: DioramaPiece
    canBeHit: boolean
    
    stateChanged(from: DioramaPieceState, to: DioramaPieceState): void
    moved(from: DioramaPoint, to: DioramaPoint): void

    animationFrames?(state: DioramaPieceState, direction: number, config: any): { from: number, to: number, speed: number, doNotLoop?: boolean, loopFrom?: number }
}

export declare class Diorama extends ViewPortContainer {
    enableMovement()
    disableMovement()

    addPlayer(sprite: PIXI.AnimatedSprite, location: DioramaGridLocation, speed: { move: number, attack: number }, animation: DioramaAnimationConfig, handler: DioramaPieceHandler): DioramaPlayer
    addCharacter(sprite: PIXI.AnimatedSprite, location: DioramaGridLocation, speed: { move: number, attack: number }, animation: DioramaAnimationConfig, handler: DioramaPieceHandler): DioramaCharacter
    addFeature(sprite: PIXI.Sprite, location: DioramaPoint, gridConfig?: DioramaFeatureGridConfig): DioramaFeature
    addToSurface(sprite: PIXI.Sprite, location: DioramaPoint)
    
    removeCharacter(piece: DioramaCharacter): void
    removeFeature(feature: DioramaFeature)
    removeFromSurface(sprite: PIXI.Sprite)

    /* async */  moveCameraTo(location: DioramaPoint): Promise<void>
    characterPathTo(piece: DioramaCharacter, location: DioramaGridLocation): boolean
    characterMoveTo(piece: DioramaCharacter, location: DioramaGridLocation): void

    featureMoveTo(feature: DioramaFeature, location: DioramaPoint): void

    readonly characterCount: number
    charactersWithinDistance(location: DioramaPoint, distance: number): [DioramaCharacter]
    charactersWithState(state: DioramaPieceState): [DioramaCharacter]

    // IMPORTANT - these mutate the param, is that ok?
    locationToGrid(location: DioramaPoint)
    gridToLocation(location: DioramaGridLocation)

    distanceBetween(fromLocation: DioramaGridLocation, toLocation: DioramaGridLocation): { pixels: number, gridCells: number}
    directionOf(fromLocation: DioramaGridLocation, toLocation: DioramaGridLocation): { up: boolean, down: boolean, left: boolean, righ: boolean}
}

export interface DPadControllerConfig {
    size: ContainerSizePreference
    position: ContainerPositionPreference,
    spriteSheet: string
    dPadSprite: string
    buttonOneSprite: string
    buttonTwoSprite: string
}

export declare class DPadController {
    enable(): void
}

export declare class Engine {
    // readonly view: View
    readonly timer: Timer

    initialise(container: HTMLElement, defaultTextConfig: TextConfig): void
    /* async */ load(spriteSheets: Array<string>): Promise<void>

    makeSprite(spriteSheet: string, spriteName: string, anchorCenter?: boolean): PIXI.Sprite
    makeAnimatedSprite(spriteSheet: string, animationName: string, anchorCenter?: boolean): PIXI.AnimatedSprite
    makeText(text: string, textConfig?: TextConfig, anchorCenter?: boolean): PIXI.Text
    makeButton(config: ButtonConfig): Button
    makeContainer(): PIXI.Container

    addBoard(config: BoardConfig): Board
    addDiorama(config: DioramaConfig): Diorama
    addDPadController(config: DPadControllerConfig, handler: ControllerHandler, sendCancel?: boolean): DPadController
    addHorizontalContainer(config: HorizontalContainerConfig): HorizontalContainer
    addVerticalContainer(config: VerticalContainerConfig): VerticalContainer
    
    add(object: PIXI.DisplayObject, centerInView?: boolean): void
    remove(object: PIXI.DisplayObject): void

    /*async*/ fadeIn(object: PIXI.DisplayObject|[PIXI.DisplayObject], seconds: number): Promise<void>
    /*async*/ fadeOut(object: PIXI.DisplayObject|[PIXI.DisplayObject], seconds: number): Promise<void>

    enableKeyboard(handler: ControllerHandler, sendCancel?: boolean): void
    disableKeyboard(): void
    interceptKeyboard(handler: () => any)
}

export interface ColorStepper {
    step(): void
    toTint(): number
}

export interface LocationStepper {
    step(): { x: number, y: number }
    hasArrived: boolean
}

export declare class Calc {
    static random(from: number, to: number): number
    static randomInteger(from: number, to: number): number
    static randomBoolean(percentageLikelihood?: number): boolean

    static shuffle(array: []): []

    static colorStepper(from: { red: number, green: number, blue: number }, to: { red: number, green: number, blue: number }, steps: number): ColorStepper
    static locationStepper(from: { x: number, y: number}, to: { x: number, y: number}): LocationStepper

    static distance(from: { x: number, y: number}, to: { x: number, y: number}): number
    static angle(from: { x: number, y: number}, to: { x: number, y: number}): number
}