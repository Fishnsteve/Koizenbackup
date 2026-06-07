/******************************************************************************************************************************************
 *
 * Filename    : app.ts
 * Project     : 04_WaterDrops
 * Description : Main application file for the graphical visualization of a water drops falling on a surface and produce water ripples.
 *
 *               Base algorithm taken from: https://web.archive.org/web/20160418004149/http://freespace.virgin.net/hugo.elias/graphics/x_water.htm
 *               Extended to apply it to images.
 *
 * Sunshine, October 2023
 * www.sunshine2k.de | www.bastian-molkenthin.de
 *
 * This file is licensed under MIT licence. For further details, see http://www.sunshine2k.de/license.html.
 *
 *****************************************************************************************************************************************/

/**
 * Class manages the two buffer maps that hold the "height" values of the water.
 * Contains the "old" map of the previous cycle and the current height map. 
 * 
class HeightBufferMaps {
    private previousBuffer: number[][];
    private currentBuffer: number[][];

    private dampingFactor: number = 0.98;

    constructor(private width: number, private height: number) {
        this.InitHeightMaps();
    }

    public InitHeightMaps = (): void => {
        this.previousBuffer = [];
        this.currentBuffer = [];
        for (let x: number = 0; x < this.width; x++) {
            this.previousBuffer[x] = new Array<number>();
            this.currentBuffer[x] = new Array<number>();
            for (let y: number = 0; y < this.height; y++) {
                this.previousBuffer[x][y] = 0;
                this.currentBuffer[x][y] = 0;
            }
        }
    }

    public UpdateHeightMaps = (): void => {
        for (let x: number = 1; x < this.width - 1; x++) {
            for (let y: number = 1; y < this.height - 1; y++) {

                this.currentBuffer[x][y] =
                    (this.previousBuffer[x - 1][y] +
                        this.previousBuffer[x + 1][y] +
                        this.previousBuffer[x][y - 1] +
                        this.previousBuffer[x][y + 1]) / 2
                    - this.currentBuffer[x][y];

                this.currentBuffer[x][y] = this.currentBuffer[x][y] * this.dampingFactor;

                if (this.currentBuffer[x][y] < 1)
                    this.currentBuffer[x][y] = 0;
            }
        }
    }

    public SwapMaps = (): void => {
        let tempBuffer: number[][] = this.previousBuffer;
        this.previousBuffer = this.currentBuffer;
        this.currentBuffer = tempBuffer;
    }

    public CreateDrop = (x: number, y: number, radius: number = 1, val: number = 200) => {
        if (radius == 1) {
            this.previousBuffer[x][y] = val;
        }
        else {
            for (let i = -radius; i <= radius; i++) {
                for (let j = -radius; j <= radius; j++) {
                    if ((x + i) > 0 && ((x + i) < (this.width - 1)) &&
                        (y + j) > 0 && ((y + j) < (this.height - 1))) {
                        if (i * i + j * j < radius * radius) {
                            this.previousBuffer[x + i][y + j] = val;
                        }
                    }
                }
            }
        }
    }

    public GetCurrentBufferValue = (x: number, y: number): number => {
        return this.currentBuffer[x][y];
    }

    public SetDampingFactor = (factor: number): void => {
        this.dampingFactor = factor;
    }
}

enum DrawingModeType {
    PIXEL_BLACK_WHITE,
    IMAGE
};

enum WaterDropModeType {
    MOUSE_MOVE,
    RANDOM
};

class WaterDropEffectApp extends GraphicsLoop {

    private waveMaps: HeightBufferMaps;

    private backgroundImgElem: HTMLImageElement;

    private backgroundImgOffscreenCvsElem: HTMLCanvasElement = undefined;
    private backgroundImgOffCtx: CanvasRenderingContext2D = undefined;
    private backgroundPixelArray: Uint8ClampedArray = undefined;

    private drawingMode: DrawingModeType = undefined;
    private waterDropCreationMode: WaterDropModeType = undefined;
    private guihandler: GuiHandler = undefined;

    constructor(htmlCvsElem: HTMLCanvasElement) {
        super(htmlCvsElem);
        this.setBackground("#000000");

        this.drawingMode = DrawingModeType.PIXEL_BLACK_WHITE;
        this.waterDropCreationMode = WaterDropModeType.MOUSE_MOVE;

        this.waveMaps = new HeightBufferMaps(this.getCanvasWidth(), this.getCanvasHeight());

        htmlCvsElem.addEventListener("mousemove", this.mouseMove);

        this.loadBackgroundImage('background.png');
    }


    private loadBackgroundImage = (filename: string) => {
        var img = new Image();
        img.src = filename;
        img.onload = () => {
            if (!this.backgroundImgOffscreenCvsElem) {
                this.backgroundImgOffscreenCvsElem = document.createElement('canvas');
                this.backgroundImgOffscreenCvsElem.width = this.getCanvasWidth();
                this.backgroundImgOffscreenCvsElem.height = this.getCanvasHeight();
                this.backgroundImgOffCtx = this.backgroundImgOffscreenCvsElem.getContext("2d", { willReadFrequently: true });
            }

            this.backgroundImgElem = img;
            this.backgroundImgOffCtx.drawImage(this.backgroundImgElem, 0, 0);
            this.backgroundPixelArray = this.backgroundImgOffCtx.getImageData(0, 0, this.getCanvasWidth(), this.getCanvasHeight()).data;

            /* enable radio button in GUI that drawing mode can be switched now to image after image has finished being loaded 
            this.guihandler.enableImageDrawModeGui();
        }
    }

    public setGuiHandler = (guihandler: GuiHandler) : void => {
        this.guihandler = guihandler;
    }

    public setDrawingMode = (mode: DrawingModeType): void => {
        this.drawingMode = mode;
    }

    public setWaterDropMode = (mode: WaterDropModeType): void => {
        this.waterDropCreationMode = mode;
    }

    public setDampingFactor = (factor: number): void => {
        this.waveMaps.SetDampingFactor(factor);
    }

    private mouseMove = (event: MouseEvent): void => {

        if (this.waterDropCreationMode == WaterDropModeType.MOUSE_MOVE) {
            let x, y;

            /* in full screen, the mouse position is reported in screen dimension while the canvas size remains,
               so we neeed to scale the mouse screen position to the canvas dimension 
            if (this.guihandler.isFullScreen()) {
                x = Math.floor(event.offsetX / window.innerWidth * this.getCanvasWidth());
                y = Math.floor(event.offsetY / window.innerHeight * this.getCanvasHeight());
            } else {
                x = event.offsetX;
                y = event.offsetY;
            }
            this.waveMaps.CreateDrop(x, y, 5, 100);
        }
    }

    protected update = (time: number): void => {

    }

    protected draw = (ctx: CanvasRenderingContext2D, time: number): void => {

        if (this.waterDropCreationMode == WaterDropModeType.RANDOM) {
            let r = Util.getRandomInt(1, 10);
            if (r < 3) {
                this.waveMaps.CreateDrop(Util.getRandomInt(1, this.getCanvasWidth()), Util.getRandomInt(1, this.getCanvasHeight()),
                    Util.getRandomInt(3, 10), Util.getRandomInt(10, 200));
            }
        }

        // update the buffer
        this.waveMaps.UpdateHeightMaps();

        // draw
        ctx.save();

        if (this.drawingMode == DrawingModeType.PIXEL_BLACK_WHITE) {

            for (let x: number = 1; x < this.getCanvasWidth() - 1; x++) {
                for (let y: number = 1; y < this.getCanvasHeight() - 1; y++) {
                    let curMapValue = this.waveMaps.GetCurrentBufferValue(x, y);
                    if (curMapValue != 0) {
                        ctx.fillStyle = Util.buildRgba(
                            Math.min(curMapValue, 255),
                            Math.min(curMapValue, 255),
                            Math.min(curMapValue, 255));
                        ctx.fillRect(x, y, 1, 1);
                    }
                }
            }
            
        }

        else
        {
            if (this.drawingMode == DrawingModeType.IMAGE) {

                let imgData: ImageData = ctx.getImageData(0, 0, this.getCanvasWidth(), this.getCanvasHeight());
                let pix: Uint8ClampedArray = imgData.data;

                for (let x: number = 1; x < this.getCanvasWidth() - 1; x++) {
                    for (let y: number = 1; y < this.getCanvasHeight() - 1; y++) {

                        let i = (y * this.getCanvasWidth() + x) * 4;

                        let xGradient = Math.floor(this.waveMaps.GetCurrentBufferValue(x - 1, y) - this.waveMaps.GetCurrentBufferValue(x + 1, y));
                        let yGradient = Math.floor(this.waveMaps.GetCurrentBufferValue(x, y - 1) - this.waveMaps.GetCurrentBufferValue(x, y + 1));

                        if ((xGradient != 0) || (yGradient != 0)) {
                            //check bounds
                            if (x + xGradient >= this.getCanvasWidth() - 1) xGradient = this.getCanvasWidth() - x - 1;
                            if (y + yGradient >= this.getCanvasHeight() - 1) yGradient = this.getCanvasHeight() - y - 1;
                            if (x + xGradient < 0) xGradient = -x;
                            if (y + yGradient < 0) yGradient = -y;

                            //set colors
                            pix[i] = this.backgroundPixelArray[(((y + yGradient) * this.getCanvasWidth() + x + xGradient) * 4)];
                            pix[i + 1] = this.backgroundPixelArray[(((y + yGradient) * this.getCanvasWidth() + x + xGradient) * 4) + 1];
                            pix[i + 2] = this.backgroundPixelArray[(((y + yGradient) * this.getCanvasWidth() + x + xGradient) * 4) + 2];
                            pix[i + 3] = 255;

                        }
                        else {
                            pix[i] = this.backgroundPixelArray[i];
                            pix[i + 1] = this.backgroundPixelArray[i + 1];
                            pix[i + 2] = this.backgroundPixelArray[i + 2];
                            pix[i +3] = this.backgroundPixelArray[i + 3];
                        }

                    }
                }

                ctx.putImageData(imgData, 0, 0);
            }
        }
        

        ctx.restore();

        // swap buffer
        this.waveMaps.SwapMaps();

        return;
    }
}

class GuiHandler {

    private app: WaterDropEffectApp;

    private fullScreen: boolean;

    constructor(app: WaterDropEffectApp) {

        this.app = app;

        let radioDrawModeBlackWhite: HTMLInputElement = <HTMLInputElement>document.getElementById('radiobutton_drawmode_blackwhite');
        let radioDrawModeImage: HTMLInputElement = <HTMLInputElement>document.getElementById('radiobutton_drawmode_image');
        radioDrawModeBlackWhite.addEventListener("change", this.changeDrawMode);
        radioDrawModeImage.addEventListener("change", this.changeDrawMode);

        let radioWaterDropCreationMousemove: HTMLInputElement = <HTMLInputElement>document.getElementById('radiobutton_waterdropcreation_mousemove');
        let radioWaterDropCreationRandom: HTMLInputElement = <HTMLInputElement>document.getElementById('radiobutton_waterdropcreation_random');
        radioWaterDropCreationMousemove.addEventListener("change", this.changeWaterdropMode);
        radioWaterDropCreationRandom.addEventListener("change", this.changeWaterdropMode);

        let rangeDampingFactor: HTMLInputElement = <HTMLInputElement>document.getElementById('range_dampingfactor');
        rangeDampingFactor.addEventListener('input', this.dampingFactorChange, false);
        (<HTMLLabelElement>document.getElementById('range_dampingfactor_value_id')).innerText = rangeDampingFactor.value;

        this.fullScreen = false;
        Util.addFullScreenListener(this.fullScreenChange);
        let buttonFullScreen: HTMLButtonElement = <HTMLButtonElement>document.getElementById('button_fullscren');
        buttonFullScreen.addEventListener("click", this.changeFullScreen);
    }

    private changeFullScreen = (ev: Event) => {
        if (ev.target instanceof HTMLButtonElement) {
            this.app.setFullScreen();
        }
    }

    private changeDrawMode = (ev: Event) => {
        if (ev.target instanceof HTMLInputElement) {
            if (ev.target.id == 'radiobutton_drawmode_blackwhite') {
                this.app.setDrawingMode(DrawingModeType.PIXEL_BLACK_WHITE);
            }
            if (ev.target.id == 'radiobutton_drawmode_image') {
                this.app.setDrawingMode(DrawingModeType.IMAGE);
            }
        }
    }

    private changeWaterdropMode = (ev: Event) => {
        if (ev.target instanceof HTMLInputElement) {
            if (ev.target.id == 'radiobutton_waterdropcreation_mousemove') {
                this.app.setWaterDropMode(WaterDropModeType.MOUSE_MOVE);
            }
            if (ev.target.id == 'radiobutton_waterdropcreation_random') {
                this.app.setWaterDropMode(WaterDropModeType.RANDOM);
            }
        }
    }

    private dampingFactorChange = (ev: Event) => {
        if (ev.target instanceof HTMLInputElement) {
            (<HTMLLabelElement>document.getElementById('range_dampingfactor_value_id')).innerText = ev.target.value;
            this.app.setDampingFactor(parseFloat(ev.target.value));
        }
    }

    private fullScreenChange = (): void => {
        this.fullScreen = !this.fullScreen;

    }

    public isFullScreen = (): boolean => {
        return this.fullScreen;
    }

    public enableImageDrawModeGui = (): void => {
        (<HTMLInputElement>document.getElementById('radiobutton_drawmode_image')).removeAttribute("disabled");
    }
}

window.addEventListener("load", () => {
    let cvs: HTMLCanvasElement = <HTMLCanvasElement>document.getElementById('cvs');
    let myApp: WaterDropEffectApp = new WaterDropEffectApp(cvs);
    myApp.FpsDrawFpsValue = true;
    myApp.FpsFillStyle = "#FFFFFF";

    let guihandler: GuiHandler = new GuiHandler(myApp);
    myApp.setGuiHandler(guihandler);

    myApp.startMainLoop();
});

*/
