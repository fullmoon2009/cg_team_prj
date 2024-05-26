"use strict";

var canvas;
var gl;
var program;

var projectionMatrix;
var modelViewMatrix;

var instanceMatrix;

var modelViewMatrixLoc;

var running_horse = [
    vec4( -0.5, -0.5,  0.5, 1.0 ),
    vec4( -0.5,  0.5,  0.5, 1.0 ),
    vec4( 0.5,  0.5,  0.5, 1.0 ),
    vec4( 0.5, -0.5,  0.5, 1.0 ),
    vec4( -0.5, -0.5, -0.5, 1.0 ),
    vec4( -0.5,  0.5, -0.5, 1.0 ),
    vec4( 0.5,  0.5, -0.5, 1.0 ),
    vec4( 0.5, -0.5, -0.5, 1.0 )
];

var torsoId = 0;
var neckId  = 1;
var headId  = 2;
var leftFrontUpperLegId = 3;
var leftFrontLowerLegId = 4;
var rightFrontUpperLegId = 5;
var rightFrontLowerLegId = 6;
var leftBackUpperLegId = 7;
var leftBackLowerLegId = 8;
var rightBackUpperLegId = 9;
var rightBackLowerLegId = 10;

var torsoHeight = 2.0;
var torsoWidth = 2.5;
var upperLegHeight = 2.5;
var lowerLegHeight = 1.5;
var upperLegWidth  = 0.5;
var lowerLegWidth  = 0.5;
var neckHeight = 2.0;
var neckWidth = 1.0;
var headHeight = 1.5;
var headWidth = 1.8;

var numNodes = 11;
var numAngles = 10;
var angle = 0;

var theta = [0, -25, -5, 0, 0, 0, 180, 0, 180, 0, 0];

var numVertices = 24;

var stack = [];

var figure = [];

for( var i=0; i<numNodes; i++) figure[i] = createNode(null, null, null, null);

var vBuffer;
var modelViewLoc;

var pointsArray = [];

//-------------------------------------------

function scale4(a, b, c) {
    var result = mat4();
    result[0][0] = a;
    result[1][1] = b;
    result[2][2] = c;
    return result;
}

//--------------------------------------------


function createNode(transform, render, sibling, child){
    var node = {
        transform: transform,
        render: render,
        sibling: sibling,
        child: child,
    }
    return node;
}


function initNodes(Id) {

    var m = mat4();

    switch(Id) {

        case torsoId:
            m = rotate(theta[torsoId], 0, 1, 0);
            figure[torsoId] = createNode(m, torso, null, neckId);
            break;

        case neckId:
            m = translate(torsoWidth-1.3, torsoHeight - 0.8, 0.0);
            m = mult(m, rotate(theta[neckId], 0, 0, 1));
            figure[neckId] = createNode(m, neck, leftFrontUpperLegId, headId);
            break;

        case headId:
            m = translate(neckWidth/2+0.13, neckHeight-0.5, 0.0);
            m = mult(m, rotate(theta[headId], 0, 0, 1));
            figure[headId] = createNode(m, head, null, null);
            break;

        case leftFrontUpperLegId:
            m = translate(torsoWidth-0.88, -upperLegHeight+0.2, -1.0);
            m = mult(m, rotate(theta[leftFrontUpperLegId], 0, 0, 1));
            figure[leftFrontUpperLegId] = createNode(m, leftFrontUpperLeg, rightFrontUpperLegId, leftFrontLowerLegId);
            break;

        case leftFrontLowerLegId:
            m = translate(0, -upperLegHeight + 1.0, 0);
            m = mult(m, rotate(theta[leftFrontLowerLegId], 0, 0, 1));
            figure[leftFrontLowerLegId] = createNode(m, leftFrontLowerLeg, null, null);
            break;

        case rightFrontUpperLegId:
            m = translate(torsoWidth-0.88, -upperLegHeight+0.2, 1.0);
            m = mult(m, rotate(theta[rightFrontUpperLegId], 0, 0, 1));
            figure[rightFrontUpperLegId] = createNode(m, rightFrontUpperLeg, leftBackUpperLegId, rightFrontLowerLegId);
            break;

        case rightFrontLowerLegId:
            m = translate(0, -upperLegHeight+2.5, 0);
            m = mult(m, rotate(theta[rightFrontLowerLegId], 0, 0, 1));
            figure[rightFrontLowerLegId] = createNode(m, rightFrontLowerLeg, null, null);
            break;

        case leftBackUpperLegId:
            m = translate(-torsoWidth+0.88, -upperLegHeight+0.2, -1.0);
            m = mult(m, rotate(theta[leftBackUpperLegId], 0, 0, 1));
            figure[leftBackUpperLegId] = createNode(m, leftBackUpperLeg, rightBackUpperLegId, leftBackLowerLegId);
            break;

        case leftBackLowerLegId:
            m = translate(0, -upperLegHeight+2.5, 0);
            m = mult(m, rotate(theta[leftBackLowerLegId], 0, 0, 1));
            figure[leftBackLowerLegId] = createNode(m, leftBackLowerLeg, null, null);
            break;

        case rightBackUpperLegId:
            m = translate(-torsoWidth+0.88, -upperLegHeight+0.2, 1.0);
            m = mult(m, rotate(theta[rightBackUpperLegId], 0, 0, 1));
            figure[rightBackUpperLegId] = createNode(m, rightBackUpperLeg, null, rightBackLowerLegId);
            break;

        case rightBackLowerLegId:
            m = translate(0, -upperLegHeight+1.0, 0);
            m = mult(m, rotate(theta[rightBackLowerLegId], 0, 0, 1));
            figure[rightBackLowerLegId] = createNode(m, rightBackLowerLeg, null, null);
            break;
    }
}

function traverse(Id) {

    if (Id == null)
        return;
    stack.push(modelViewMatrix);
    modelViewMatrix = mult(modelViewMatrix, figure[Id].transform);
    figure[Id].render();
    if (figure[Id].child != null)
        traverse(figure[Id].child);
    modelViewMatrix = stack.pop();
    if (figure[Id].sibling != null)
        traverse(figure[Id].sibling);
}

function torso() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * torsoHeight, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(torsoWidth*1.5, torsoHeight*0.8, torsoWidth));
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function head() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * headHeight, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(headWidth*1.3, headHeight/2, neckWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function neck() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * neckHeight, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(neckWidth, neckHeight, neckWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftFrontUpperLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * upperLegHeight, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(upperLegWidth, upperLegHeight, upperLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftFrontLowerLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * lowerLegHeight, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(lowerLegWidth, lowerLegHeight, lowerLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightFrontUpperLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * upperLegHeight, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(upperLegWidth, upperLegHeight, upperLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightFrontLowerLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * lowerLegHeight, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(lowerLegWidth, lowerLegHeight, lowerLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftBackUpperLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * upperLegHeight, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(upperLegWidth, upperLegHeight, upperLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftBackLowerLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * lowerLegHeight, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(lowerLegWidth, lowerLegHeight, lowerLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightBackUpperLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * upperLegHeight, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(upperLegWidth, upperLegHeight, upperLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightBackLowerLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * lowerLegHeight, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(lowerLegWidth, lowerLegHeight, lowerLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function quad(a, b, c, d) {
    pointsArray.push(running_horse[a]);
    pointsArray.push(running_horse[b]);
    pointsArray.push(running_horse[c]);
    pointsArray.push(running_horse[d]);
}


function cube()
{
    quad( 1, 0, 3, 2 );
    quad( 2, 3, 7, 6 );
    quad( 3, 0, 4, 7 );
    quad( 6, 5, 1, 2 );
    quad( 4, 5, 6, 7 );
    quad( 5, 4, 0, 1 );
}


window.onload = function init() {

    canvas = document.getElementById( "gl-canvas" );

    gl = WebGLUtils.setupWebGL( canvas );
    if ( !gl ) { alert( "WebGL isn't available" ); }

    gl.viewport( 0, 0, canvas.width, canvas.height );
    gl.clearColor( 1.0, 1.0, 1.0, 1.0 );

    //
    //  Load shaders and initialize attribute buffers
    //
    program = initShaders( gl, "vertex-shader", "fragment-shader");

    gl.useProgram( program);

    instanceMatrix = mat4();

    projectionMatrix = ortho(-10.0,10.0,-10.0, 10.0,-10.0,10.0);
    modelViewMatrix = mat4();
    modelViewMatrix = mult(rotate(0.0, 1, 0, 0), modelViewMatrix);
    modelViewMatrix = mult(rotate(angle, 0, 1, 0), modelViewMatrix);


    gl.uniformMatrix4fv(gl.getUniformLocation( program, "modelViewMatrix"), false, flatten(modelViewMatrix) );
    gl.uniformMatrix4fv( gl.getUniformLocation( program, "projectionMatrix"), false, flatten(projectionMatrix) );

    modelViewMatrixLoc = gl.getUniformLocation(program, "modelViewMatrix")

    cube();

    vBuffer = gl.createBuffer();

    gl.bindBuffer( gl.ARRAY_BUFFER, vBuffer );
    gl.bufferData(gl.ARRAY_BUFFER, flatten(pointsArray), gl.STATIC_DRAW);

    var vPosition = gl.getAttribLocation( program, "vPosition" );
    gl.vertexAttribPointer( vPosition, 4, gl.FLOAT, false, 0, 0 );
    gl.enableVertexAttribArray( vPosition );

    for(i=0; i<numNodes; i++) initNodes(i);

    render();
}


var render = function() {

    angle += 0.001;
    modelViewMatrix = mult(rotate(angle, 0, 1, 0), modelViewMatrix);
    modelViewMatrixLoc = gl.getUniformLocation(program, "modelViewMatrix")

    gl.clear( gl.COLOR_BUFFER_BIT );
    traverse(torsoId);
    requestAnimFrame(render);
}
