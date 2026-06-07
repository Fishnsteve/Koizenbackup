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
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
/**
 * Class manages the two buffer maps that hold the "height" values of the water.
 * Contains the "old" map of the previous cycle and the current height map.
 * */
var HeightBufferMaps = /** @class */ (function () {
    function HeightBufferMaps(width, height) {
        var _this = this;
        this.width = width;
        this.height = height;
        this.dampingFactor = 0.98;
        this.InitHeightMaps = function () {
            _this.previousBuffer = [];
            _this.currentBuffer = [];
            for (var x = 0; x < _this.width; x++) {
                _this.previousBuffer[x] = new Array();
                _this.currentBuffer[x] = new Array();
                for (var y = 0; y < _this.height; y++) {
                    _this.previousBuffer[x][y] = 0;
                    _this.currentBuffer[x][y] = 0;
                }
            }
        };
        this.UpdateHeightMaps = function () {
            for (var x = 1; x < _this.width - 1; x++) {
                for (var y = 1; y < _this.height - 1; y++) {
                    _this.currentBuffer[x][y] =
                        (_this.previousBuffer[x - 1][y] +
                            _this.previousBuffer[x + 1][y] +
                            _this.previousBuffer[x][y - 1] +
                            _this.previousBuffer[x][y + 1]) / 2
                            - _this.currentBuffer[x][y];
                    _this.currentBuffer[x][y] = _this.currentBuffer[x][y] * _this.dampingFactor;
                    if (_this.currentBuffer[x][y] < 1)
                        _this.currentBuffer[x][y] = 0;
                }
            }
        };
        this.SwapMaps = function () {
            var tempBuffer = _this.previousBuffer;
            _this.previousBuffer = _this.currentBuffer;
            _this.currentBuffer = tempBuffer;
        };
        this.CreateDrop = function (x, y, radius, val) {
            if (radius === void 0) { radius = 1; }
            if (val === void 0) { val = 200; }
            if (radius == 1) {
                _this.previousBuffer[x][y] = val;
            }
            else {
                for (var i = -radius; i <= radius; i++) {
                    for (var j = -radius; j <= radius; j++) {
                        if ((x + i) > 0 && ((x + i) < (_this.width - 1)) &&
                            (y + j) > 0 && ((y + j) < (_this.height - 1))) {
                            if (i * i + j * j < radius * radius) {
                                _this.previousBuffer[x + i][y + j] = val;
                            }
                        }
                    }
                }
            }
        };
        this.GetCurrentBufferValue = function (x, y) {
            return _this.currentBuffer[x][y];
        };
        this.SetDampingFactor = function (factor) {
            _this.dampingFactor = factor;
        };
        this.InitHeightMaps();
    }
    return HeightBufferMaps;
}());
var DrawingModeType;
(function (DrawingModeType) {
    DrawingModeType[DrawingModeType["PIXEL_BLACK_WHITE"] = 0] = "PIXEL_BLACK_WHITE";
    DrawingModeType[DrawingModeType["IMAGE"] = 1] = "IMAGE";
})(DrawingModeType || (DrawingModeType = {}));
;
var WaterDropModeType;
(function (WaterDropModeType) {
    WaterDropModeType[WaterDropModeType["MOUSE_MOVE"] = 0] = "MOUSE_MOVE";
    WaterDropModeType[WaterDropModeType["RANDOM"] = 1] = "RANDOM";
})(WaterDropModeType || (WaterDropModeType = {}));
;
var WaterDropEffectApp = /** @class */ (function (_super) {
    __extends(WaterDropEffectApp, _super);
    function WaterDropEffectApp(htmlCvsElem) {
        var _this = _super.call(this, htmlCvsElem) || this;
        _this.backgroundImgOffscreenCvsElem = undefined;
        _this.backgroundImgOffCtx = undefined;
        _this.backgroundPixelArray = undefined;
        _this.drawingMode = undefined;
        _this.waterDropCreationMode = undefined;
        _this.guihandler = undefined;
        _this.loadBackgroundImage = function (filename) {
            var img = new Image();
            img.src = filename;
            img.onload = function () {
                if (!_this.backgroundImgOffscreenCvsElem) {
                    _this.backgroundImgOffscreenCvsElem = document.createElement('canvas');
                    _this.backgroundImgOffscreenCvsElem.width = _this.getCanvasWidth();
                    _this.backgroundImgOffscreenCvsElem.height = _this.getCanvasHeight();
                    _this.backgroundImgOffCtx = _this.backgroundImgOffscreenCvsElem.getContext("2d", { willReadFrequently: true });
                }
                _this.backgroundImgElem = img;
                _this.backgroundImgOffCtx.drawImage(_this.backgroundImgElem, 0, 0);
                _this.backgroundPixelArray = _this.backgroundImgOffCtx.getImageData(0, 0, _this.getCanvasWidth(), _this.getCanvasHeight()).data;
                /* enable radio button in GUI that drawing mode can be switched now to image after image has finished being loaded */
                _this.guihandler.enableImageDrawModeGui();
            };
        };
        _this.setGuiHandler = function (guihandler) {
            _this.guihandler = guihandler;
        };
        _this.setDrawingMode = function (mode) {
            _this.drawingMode = mode;
        };
        _this.setWaterDropMode = function (mode) {
            _this.waterDropCreationMode = mode;
        };
        _this.setDampingFactor = function (factor) {
            _this.waveMaps.SetDampingFactor(factor);
        };
        _this.mouseMove = function (event) {
            if (_this.waterDropCreationMode == WaterDropModeType.MOUSE_MOVE) {
                var x = void 0, y = void 0;
                /* in full screen, the mouse position is reported in screen dimension while the canvas size remains,
                   so we neeed to scale the mouse screen position to the canvas dimension */
                if (_this.guihandler.isFullScreen()) {
                    x = Math.floor(event.offsetX / window.innerWidth * _this.getCanvasWidth());
                    y = Math.floor(event.offsetY / window.innerHeight * _this.getCanvasHeight());
                }
                else {
                    x = event.offsetX;
                    y = event.offsetY;
                }
                _this.waveMaps.CreateDrop(x, y, 5, 100);
            }
        };
        _this.update = function (time) {
        };
        _this.draw = function (ctx, time) {
            if (_this.waterDropCreationMode == WaterDropModeType.RANDOM) {
                var r = Util.getRandomInt(1, 10);
                if (r < 3) {
                    _this.waveMaps.CreateDrop(Util.getRandomInt(1, _this.getCanvasWidth()), Util.getRandomInt(1, _this.getCanvasHeight()), Util.getRandomInt(3, 10), Util.getRandomInt(10, 200));
                }
            }
            // update the buffer
            _this.waveMaps.UpdateHeightMaps();
            // draw
            ctx.save();
            if (_this.drawingMode == DrawingModeType.PIXEL_BLACK_WHITE) {
                for (var x = 1; x < _this.getCanvasWidth() - 1; x++) {
                    for (var y = 1; y < _this.getCanvasHeight() - 1; y++) {
                        var curMapValue = _this.waveMaps.GetCurrentBufferValue(x, y);
                        if (curMapValue != 0) {
                            ctx.fillStyle = Util.buildRgba(Math.min(curMapValue, 255), Math.min(curMapValue, 255), Math.min(curMapValue, 255));
                            ctx.fillRect(x, y, 1, 1);
                        }
                    }
                }
            }
            else {
                if (_this.drawingMode == DrawingModeType.IMAGE) {
                    var imgData = ctx.getImageData(0, 0, _this.getCanvasWidth(), _this.getCanvasHeight());
                    var pix = imgData.data;
                    for (var x = 1; x < _this.getCanvasWidth() - 1; x++) {
                        for (var y = 1; y < _this.getCanvasHeight() - 1; y++) {
                            var i = (y * _this.getCanvasWidth() + x) * 4;
                            var xGradient = Math.floor(_this.waveMaps.GetCurrentBufferValue(x - 1, y) - _this.waveMaps.GetCurrentBufferValue(x + 1, y));
                            var yGradient = Math.floor(_this.waveMaps.GetCurrentBufferValue(x, y - 1) - _this.waveMaps.GetCurrentBufferValue(x, y + 1));
                            if ((xGradient != 0) || (yGradient != 0)) {
                                //check bounds
                                if (x + xGradient >= _this.getCanvasWidth() - 1)
                                    xGradient = _this.getCanvasWidth() - x - 1;
                                if (y + yGradient >= _this.getCanvasHeight() - 1)
                                    yGradient = _this.getCanvasHeight() - y - 1;
                                if (x + xGradient < 0)
                                    xGradient = -x;
                                if (y + yGradient < 0)
                                    yGradient = -y;
                                //set colors
                                pix[i] = _this.backgroundPixelArray[(((y + yGradient) * _this.getCanvasWidth() + x + xGradient) * 4)];
                                pix[i + 1] = _this.backgroundPixelArray[(((y + yGradient) * _this.getCanvasWidth() + x + xGradient) * 4) + 1];
                                pix[i + 2] = _this.backgroundPixelArray[(((y + yGradient) * _this.getCanvasWidth() + x + xGradient) * 4) + 2];
                                pix[i + 3] = 255;
                            }
                            else {
                                pix[i] = _this.backgroundPixelArray[i];
                                pix[i + 1] = _this.backgroundPixelArray[i + 1];
                                pix[i + 2] = _this.backgroundPixelArray[i + 2];
                                pix[i + 3] = _this.backgroundPixelArray[i + 3];
                            }
                        }
                    }
                    ctx.putImageData(imgData, 0, 0);
                }
            }
            ctx.restore();
            // swap buffer
            _this.waveMaps.SwapMaps();
            return;
        };
        _this.setBackground("#000000");
        _this.drawingMode = DrawingModeType.PIXEL_BLACK_WHITE;
        _this.waterDropCreationMode = WaterDropModeType.MOUSE_MOVE;
        _this.waveMaps = new HeightBufferMaps(_this.getCanvasWidth(), _this.getCanvasHeight());
        htmlCvsElem.addEventListener("mousemove", _this.mouseMove);
        _this.loadBackgroundImage('background.png');
        return _this;
    }
    return WaterDropEffectApp;
}(GraphicsLoop));
var GuiHandler = /** @class */ (function () {
    function GuiHandler(app) {
        var _this = this;
        this.changeFullScreen = function (ev) {
            if (ev.target instanceof HTMLButtonElement) {
                _this.app.setFullScreen();
            }
        };
        this.changeDrawMode = function (ev) {
            if (ev.target instanceof HTMLInputElement) {
                if (ev.target.id == 'radiobutton_drawmode_blackwhite') {
                    _this.app.setDrawingMode(DrawingModeType.PIXEL_BLACK_WHITE);
                }
                if (ev.target.id == 'radiobutton_drawmode_image') {
                    _this.app.setDrawingMode(DrawingModeType.IMAGE);
                }
            }
        };
        this.changeWaterdropMode = function (ev) {
            if (ev.target instanceof HTMLInputElement) {
                if (ev.target.id == 'radiobutton_waterdropcreation_mousemove') {
                    _this.app.setWaterDropMode(WaterDropModeType.MOUSE_MOVE);
                }
                if (ev.target.id == 'radiobutton_waterdropcreation_random') {
                    _this.app.setWaterDropMode(WaterDropModeType.RANDOM);
                }
            }
        };
        this.dampingFactorChange = function (ev) {
            if (ev.target instanceof HTMLInputElement) {
                document.getElementById('range_dampingfactor_value_id').innerText = ev.target.value;
                _this.app.setDampingFactor(parseFloat(ev.target.value));
            }
        };
        this.fullScreenChange = function () {
            _this.fullScreen = !_this.fullScreen;
        };
        this.isFullScreen = function () {
            return _this.fullScreen;
        };
        this.enableImageDrawModeGui = function () {
            document.getElementById('radiobutton_drawmode_image').removeAttribute("disabled");
        };
        this.app = app;
        var radioDrawModeBlackWhite = document.getElementById('radiobutton_drawmode_blackwhite');
        var radioDrawModeImage = document.getElementById('radiobutton_drawmode_image');
        radioDrawModeBlackWhite.addEventListener("change", this.changeDrawMode);
        radioDrawModeImage.addEventListener("change", this.changeDrawMode);
        var radioWaterDropCreationMousemove = document.getElementById('radiobutton_waterdropcreation_mousemove');
        var radioWaterDropCreationRandom = document.getElementById('radiobutton_waterdropcreation_random');
        radioWaterDropCreationMousemove.addEventListener("change", this.changeWaterdropMode);
        radioWaterDropCreationRandom.addEventListener("change", this.changeWaterdropMode);
        var rangeDampingFactor = document.getElementById('range_dampingfactor');
        rangeDampingFactor.addEventListener('input', this.dampingFactorChange, false);
        document.getElementById('range_dampingfactor_value_id').innerText = rangeDampingFactor.value;
        this.fullScreen = false;
        Util.addFullScreenListener(this.fullScreenChange);
        var buttonFullScreen = document.getElementById('button_fullscren');
        buttonFullScreen.addEventListener("click", this.changeFullScreen);
    }
    return GuiHandler;
}());
window.addEventListener("load", function () {
    var cvs = document.getElementById('cvs');
    var myApp = new WaterDropEffectApp(cvs);
    myApp.FpsDrawFpsValue = true;
    myApp.FpsFillStyle = "#FFFFFF";
    var guihandler = new GuiHandler(myApp);
    myApp.setGuiHandler(guihandler);
    myApp.startMainLoop();
});
//# sourceMappingURL=app.js.map