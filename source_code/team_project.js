"use strict";

var canvas;
var gl;
var program;

var projectionMatrix;
var modelViewMatrix;

var instanceMatrix;

var modelViewMatrixLoc;

var basic_vertices = [
    vec4( -0.5, -0.5,  0.5, 1.0 ),
    vec4( -0.5,  0.5,  0.5, 1.0 ),
    vec4( 0.5,  0.5,  0.5, 1.0 ),
    vec4( 0.5, -0.5,  0.5, 1.0 ),
    vec4( -0.5, -0.5, -0.5, 1.0 ),
    vec4( -0.5,  0.5, -0.5, 1.0 ),
    vec4( 0.5,  0.5, -0.5, 1.0 ),
    vec4( 0.5, -0.5, -0.5, 1.0 )
];

var texCoordsArray = [];

var texCoord = [
    vec2(0, 0),
    vec2(0, 1),
    vec2(1, 1),
    vec2(1, 0)
];

var tBuffer;
var vTexCoord;
var texture;

var ortho_left = -10.0;
var ortho_right = 10.0;

// for horse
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
var tailId = 11;
var rightEarId = 12;
var leftEarId = 13;

var torsoHeight = 2.5;
var torsoWidth = 2.8;
var upperLegHeight = 2.5 * 0.9;
var lowerLegHeight = 1.5 * 1.2;
var upperLegWidth  = 0.5;
var lowerLegWidth  = 0.5;
var neckHeight = 2.0;
var neckWidth = 1.0;
var headHeight = 1.5;
var headWidth = 1.8;
var tailHeight = 2.0;
var tailWidth = 0.5;
var earHeight = 0.75;
var earWidth = 0.25;

// for gate
var rightPillarId = 14;
var rightUpperJointId = 15;
var rightLowerJointId = 16;
var rightDoorComponent1Id = 17;
var rightDoorComponent2Id = 18;
var rightDoorComponent3Id = 19;

var leftPillarId = 20;
var leftUpperJointId = 21;
var leftLowerJointId = 22;
var leftDoorComponent1Id = 23;
var leftDoorComponent2Id = 24;
var leftDoorComponent3Id = 25;

var PillarHeight = 5.0;
var PillarWidth = 0.5;
var jointHeight = 0.5;
var jointWidth = 0.5;
var DoorComponentHeight = 0.25;
var DoorComponentWidth = 1.5;
var middleDoorComponentHeight = 1.5;
var middleDoorComponentWidth = 0.25;

var numHorseNodes = 14;
var numRightGateNodes = 6;
var numLeftGateNodes = 6;
var angle = 0;

var theta = [0, -25, -5, 180, 0, 180, 0, 180, 0, 180, 0, -90, 0, 0,
    0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0];

var stack = [];

var figure = [];

for( var i=0; i<numHorseNodes+numRightGateNodes+numLeftGateNodes; i++) figure[i] = createNode(null, null, null, null);

var vBuffer;
var modelViewLoc;

var pointsArray = [];

var oscillationAngle = 0; // 왕복 각도
var oscillationAngle2 = 0;
var oscillationSpeed = 1; // 왕복 속도
var oscillationSpeed2 = 7;

var oscillationAngleNeck = 1; // 왕복 각도
var oscillationSpeedNeck = 1;

var oscillationAngleRightFrontUpper = 20; // 왕복 각도
var oscillationSpeedRightFrontUpper = 7;

var oscillationAngleRightFrontLower = 0; // 왕복 각도
var oscillationSpeedRightFrontLower = 1;

var oscillationAngleRightBackUpper = 0;
var oscillationSpeedRightBackUpper = 7; 

var oscillationAngleRightBackLower = 0;
var oscillationSpeedRightBackLower = 1; 

var oscillationAngleLeftBackUpper = 20;
var oscillationSpeedLeftBackUpper = 7;

var oscillationAngleLeftBackLower = 0;
var oscillationSpeedLeftBackLower = 1;

var oscillationAngleTail = 0;
var oscillationSpeedTail = 1;

var oscillationAngleRightUpperJoint = 0;
var oscillationSpeedRightUpperJoint = 6;

var oscillationAngleRightLowerJoint = 0;
var oscillationSpeedRightLowerJoint = 6;

var oscillationAngleLeftUpperJoint = 0;
var oscillationSpeedLeftUpperJoint = 6;

var oscillationAngleLeftLowerJoint = 0;
var oscillationSpeedLeftLowerJoint = 6;

var modelPosition = 0;
var fixed = -0.01;

var timeBasedTranslation = -0.01 * Date.now();

function scale4(a, b, c) {
    var result = mat4();
    result[0][0] = a;
    result[1][1] = b;
    result[2][2] = c;
    return result;
}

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
            figure[headId] = createNode(m, head, null, leftEarId);
            break;

        case leftFrontUpperLegId:
            m = translate(torsoWidth-0.88, upperLegHeight-2.3, -1.0);
            m = mult(m, rotate(theta[leftFrontUpperLegId], 0, 0, 1));
            figure[leftFrontUpperLegId] = createNode(m, leftFrontUpperLeg, rightFrontUpperLegId, leftFrontLowerLegId);
            break;

        case leftFrontLowerLegId:
            m = translate(0, upperLegHeight, 0);
            m = mult(m, rotate(theta[leftFrontLowerLegId], 0, 0, 1));
            figure[leftFrontLowerLegId] = createNode(m, leftFrontLowerLeg, null, null);
            break;

        case rightFrontUpperLegId:
            m = translate(torsoWidth-0.88, upperLegHeight-2.3, 1.0);
            m = mult(m, rotate(theta[rightFrontUpperLegId], 0, 0, 1));
            figure[rightFrontUpperLegId] = createNode(m, rightFrontUpperLeg, leftBackUpperLegId, rightFrontLowerLegId);
            break;

        case rightFrontLowerLegId:
            m = translate(0, upperLegHeight, 0);
            m = mult(m, rotate(theta[rightFrontLowerLegId], 0, 0, 1));
            figure[rightFrontLowerLegId] = createNode(m, rightFrontLowerLeg, null, null);
            break;

        case leftBackUpperLegId:
            m = translate(-torsoWidth+0.88, upperLegHeight-2.3, -1.0);
            m = mult(m, rotate(theta[leftBackUpperLegId], 0, 0, 1));
            figure[leftBackUpperLegId] = createNode(m, leftBackUpperLeg, rightBackUpperLegId, leftBackLowerLegId);
            break;

        case leftBackLowerLegId:
            m = translate(0, upperLegHeight, 0);
            m = mult(m, rotate(theta[leftBackLowerLegId], 0, 0, 1));
            figure[leftBackLowerLegId] = createNode(m, leftBackLowerLeg, null, null);
            break;

        case rightBackUpperLegId:
            m = translate(-torsoWidth+0.88, upperLegHeight-2.3, 1.0);
            m = mult(m, rotate(theta[rightBackUpperLegId], 0, 0, 1));
            figure[rightBackUpperLegId] = createNode(m, rightBackUpperLeg, tailId, rightBackLowerLegId);
            break;

        case rightBackLowerLegId:
            m = translate(0, upperLegHeight, 0);
            m = mult(m, rotate(theta[rightBackLowerLegId], 0, 0, 1));
            figure[rightBackLowerLegId] = createNode(m, rightBackLowerLeg, null, null);
            break;

        case tailId:
            m = translate(-torsoWidth, tailHeight-0.5, 0.0);
            m = mult(m, rotate(theta[tailId], 0, 0, 1));
            figure[tailId] = createNode(m, tail, null, null);
            break;

        case rightEarId:
            m = translate( -0.3, -headHeight + 1.9, 0.38);
            m = mult(m, rotate(theta[headId], 0, 0, 1));
            figure[rightEarId] = createNode(m, rightEar, null, null);
            break;

        case leftEarId:
            m = translate(-0.3, -headHeight + 1.9, -0.38);
            m = mult(m, rotate(theta[headId], 0, 0, 1));
            figure[leftEarId] = createNode(m, leftEar, rightEarId, null);
            break;

        case rightPillarId:
            m = rotate(theta[rightPillarId], 0, 1, 0);
            figure[rightPillarId] = createNode(m, rightPillar, null, rightUpperJointId);
            break;

        case rightUpperJointId:
            m = translate( 6.0, 3.3, 2.3);
            m = mult(m, rotateY(theta[rightUpperJointId], 0, 0, 1));
            figure[rightUpperJointId] = createNode(m, rightUpperJoint, rightLowerJointId, rightDoorComponent1Id);
            break;

        case rightLowerJointId:
            m = translate( 6.0, -1.45, 2.3);
            m = mult(m, rotateY(theta[rightLowerJointId], 0, 0, 1));
            figure[rightLowerJointId] = createNode(m, rightLowerJoint, null, rightDoorComponent3Id);
            break;

        case rightDoorComponent1Id:
            m = translate( -0.3, -0.8, -1.2);
            m = mult(m, rotate(theta[rightDoorComponent1Id], 0, 0, 1));
            figure[rightDoorComponent1Id] = createNode(m, rightDoorComponent1, null, rightDoorComponent2Id);
            break;

        case rightDoorComponent2Id:
            m = translate( -1.3, -1.2, -2.0);
            m = mult(m, rotate(theta[rightDoorComponent2Id], 0, 0, 1));
            figure[rightDoorComponent2Id] = createNode(m, rightDoorComponent2, null, null);
            break;

        case rightDoorComponent3Id:
            m = translate( -0.3, -0.8, -1.2);
            m = mult(m, rotate(theta[rightDoorComponent3Id], 0, 0, 1));
            figure[rightDoorComponent3Id] = createNode(m, rightDoorComponent3, null, null);
            break;

        case leftPillarId:
            m = translate( 0.0, 0.0, 0.0);
            m = mult(m, rotate(theta[leftPillarId], 0, 0, 1));
            figure[leftPillarId] = createNode(m, leftPillar, null, leftUpperJointId);
            break;

        case leftUpperJointId:
            m = translate( 6,  jointHeight * 11.8 + 0.85, -2.5);
            m = mult(m, rotateY(theta[leftUpperJointId], 0, 0, 1));
            figure[leftUpperJointId] = createNode(m, leftUpperJoint, leftLowerJointId, leftDoorComponent1Id);
            break;

        case leftLowerJointId:
            m = translate( 6,  jointHeight + 1.5, -2.5);
            m = mult(m, rotateY(theta[leftLowerJointId], 0, 0, 1));
            figure[leftLowerJointId] = createNode(m, leftLowerJoint, null, leftDoorComponent3Id);
            break;

        case leftDoorComponent1Id:
            m = translate(-1.7 + DoorComponentWidth, -4.5 + DoorComponentHeight, DoorComponentWidth - 0.15);
            m = mult(m, rotate(theta[leftDoorComponent1Id], 1, 0, 0));
            figure[leftDoorComponent1Id] = createNode(m, leftDoorComponent1, null, leftDoorComponent2Id);
            break;

        case leftDoorComponent2Id:
            m = translate( -1.25, -1.2, -0.855);
            m = mult(m, rotate(theta[leftDoorComponent2Id], 0, 0, 1));
            figure[leftDoorComponent2Id] = createNode(m, leftDoorComponent2, null, null);
            break;

        case leftDoorComponent3Id:
            m = translate( -0.2, -4.25, 0.95);
            m = mult(m, rotate(theta[leftDoorComponent3Id], 0, 0, 1));
            figure[leftDoorComponent3Id] = createNode(m, leftDoorComponent3, null, null);
            break;
    }
}


var modelSpeed = 0.01; // 모든 구성 요소의 이동 속도

function updatePosition() {
    for (var i = 0; i < numHorseNodes; i++) {
        figure[i].transform = mult(translate(modelSpeed, 0, 0), figure[i].transform);
    }
}

var horseModelPosition = vec3(0.0, 0.0, 0.0);

function traverseHorse(Id, translationMatrix) {
    if (Id == null) return;

    stack.push(modelViewMatrix);

    // horseModelPosition을 modelViewMatrix에 반영
    if (Id === torsoId) {  // 말 모델의 루트 노드가 torsoId라고 가정합니다.
        modelViewMatrix = mult(modelViewMatrix, translate(horseModelPosition[0], horseModelPosition[1], horseModelPosition[2]));
    }

    modelViewMatrix = mult(modelViewMatrix, figure[Id].transform);

    if (Id === leftFrontUpperLegId ||
        Id === leftFrontLowerLegId ||
        Id === neckId ||
        Id === rightFrontUpperLegId ||
        Id === rightFrontLowerLegId ||
        Id === rightBackUpperLegId ||
        Id === rightBackLowerLegId ||
        Id === leftBackUpperLegId ||
        Id === leftBackLowerLegId ||
        Id === tailId) {
        modelViewMatrix = mult(modelViewMatrix, rotate(theta[Id], 0, 0, 1));
    }

    figure[Id].render();
    if (figure[Id].child != null) traverseHorse(figure[Id].child, translationMatrix);
    modelViewMatrix = stack.pop();
    if (figure[Id].sibling != null) traverseHorse(figure[Id].sibling, translationMatrix);
}

function traverseGate(Id) {
    if (Id == null) return;
    stack.push(modelViewMatrix);
    modelViewMatrix = mult(modelViewMatrix, figure[Id].transform);

    if (Id === rightUpperJointId) {
        modelViewMatrix = mult(modelViewMatrix, rotate(theta[rightUpperJointId], 0, 1, 0));
    }

    if (Id === rightLowerJointId) {
        modelViewMatrix = mult(modelViewMatrix, rotate(theta[rightLowerJointId], 0, 1, 0));
    }

    if (Id === leftUpperJointId) {
        modelViewMatrix = mult(modelViewMatrix, rotate(theta[leftUpperJointId], 0, 1, 0));
    }

    if (Id === leftLowerJointId) {
        modelViewMatrix = mult(modelViewMatrix, rotate(theta[leftLowerJointId], 0, 1, 0));
    }

    figure[Id].render();
    if (figure[Id].child != null) traverseGate(figure[Id].child);
    modelViewMatrix = stack.pop();
    if (figure[Id].sibling != null) traverseGate(figure[Id].sibling);
}

function torso() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * torsoHeight, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(torsoWidth*2, torsoHeight*0.8, torsoWidth));
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function head() {
    instanceMatrix = mult(modelViewMatrix, translate(0.7, 0.5 * headHeight, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(headWidth*1.3, headHeight/2, neckWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function neck() {
    instanceMatrix = mult(modelViewMatrix, translate(0.7, neckHeight * 0.5 + 0.3, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(neckWidth, neckHeight, neckWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftFrontUpperLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * upperLegHeight - 0.3, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(upperLegWidth * 1.7, upperLegHeight, upperLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftFrontLowerLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * lowerLegHeight - 0.3, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(lowerLegWidth * 1.6, lowerLegHeight, lowerLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightFrontUpperLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * upperLegHeight - 0.3, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(upperLegWidth * 1.7, upperLegHeight, upperLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightFrontLowerLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * lowerLegHeight - 0.3, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(lowerLegWidth * 1.6, lowerLegHeight, lowerLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftBackUpperLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.45, 0.5 * upperLegHeight - 0.3, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(upperLegWidth * 1.7, upperLegHeight, upperLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftBackLowerLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.45, 0.5 * lowerLegHeight - 0.3, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(lowerLegWidth * 1.6, lowerLegHeight, lowerLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightBackUpperLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.45, 0.5 * upperLegHeight - 0.3, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(upperLegWidth * 1.7, upperLegHeight, upperLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightBackLowerLeg() {
    instanceMatrix = mult(modelViewMatrix, translate(0.45, 0.5 * lowerLegHeight - 0.3, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(lowerLegWidth * 1.6, lowerLegHeight, lowerLegWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function tail() {
    instanceMatrix = mult(modelViewMatrix, translate(0, tailHeight-3.5, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(tailWidth, tailHeight*2, tailWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightEar() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * upperLegHeight - 0.3, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(earWidth, earHeight, earWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftEar() {
    instanceMatrix = mult(modelViewMatrix, translate(0.0, 0.5 * upperLegHeight - 0.3, 0.0) );
    instanceMatrix = mult(instanceMatrix, scale4(earWidth, earHeight, earWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightPillar() {
    instanceMatrix = mult(modelViewMatrix, translate(6.0 + fixed, PillarHeight * -0.5 + 3.65, 2.5) );
    instanceMatrix = mult(instanceMatrix, scale4(PillarWidth, PillarHeight * 2, PillarWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightUpperJoint() {
    instanceMatrix = mult(modelViewMatrix, translate(jointWidth - 0.5, jointHeight + 0.2, jointWidth - 0.8) );
    instanceMatrix = mult(instanceMatrix, scale4(jointWidth, jointHeight, jointWidth));
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightLowerJoint() {
    instanceMatrix = mult(modelViewMatrix, translate(jointWidth - 0.5, jointHeight + 0.2, jointWidth - 0.8) );
    instanceMatrix = mult(instanceMatrix, scale4(jointWidth, jointHeight, jointWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightDoorComponent1() {
    instanceMatrix = mult(modelViewMatrix, translate(DoorComponentHeight, DoorComponentWidth, DoorComponentHeight));
    instanceMatrix = mult(instanceMatrix, scale4(jointWidth/2, jointHeight/2, jointWidth * 3.5) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightDoorComponent2() {
    instanceMatrix = mult(modelViewMatrix, translate(DoorComponentWidth, DoorComponentHeight, DoorComponentWidth));
    instanceMatrix = mult(instanceMatrix, scale4(jointWidth/2, jointHeight*9.5, jointWidth/2) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function rightDoorComponent3() {
    instanceMatrix = mult(modelViewMatrix, translate(DoorComponentHeight, DoorComponentWidth, DoorComponentHeight));
    instanceMatrix = mult(instanceMatrix, scale4(jointWidth/2, jointHeight/2, jointWidth * 3.5));
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftPillar() {
    instanceMatrix = mult(modelViewMatrix, translate(6.0, PillarHeight * -0.5 + 3.65, -2.5) );
    instanceMatrix = mult(instanceMatrix, scale4(PillarWidth, PillarHeight * 2, PillarWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

    function leftUpperJoint() {
    instanceMatrix = mult(modelViewMatrix, translate(-0.5 + jointWidth, -5.5 * jointHeight, jointWidth ) );
    instanceMatrix = mult(instanceMatrix, scale4(jointWidth, jointHeight, jointWidth));
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftLowerJoint() {
    instanceMatrix = mult(modelViewMatrix, translate(-0.5 + jointWidth, -5.5 * jointHeight, jointWidth) );
    instanceMatrix = mult(instanceMatrix, scale4(jointWidth, jointHeight, jointWidth) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftDoorComponent1() {
    instanceMatrix = mult(modelViewMatrix, translate(DoorComponentHeight, DoorComponentWidth, DoorComponentHeight - 0.37) );
    instanceMatrix = mult(instanceMatrix, scale4(jointWidth/2, jointHeight/2, jointWidth * 3.5) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftDoorComponent2() {
    instanceMatrix = mult(modelViewMatrix, translate(DoorComponentWidth, DoorComponentHeight, DoorComponentWidth) );
    instanceMatrix = mult(instanceMatrix, scale4(jointWidth/2, jointHeight*9.5, jointWidth/2) );
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}

function leftDoorComponent3() {
    instanceMatrix = mult(modelViewMatrix, translate(DoorComponentHeight, DoorComponentWidth, DoorComponentHeight));
    instanceMatrix = mult(instanceMatrix, scale4(jointWidth/2, jointHeight/2, jointWidth * 3.5 ));
    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(instanceMatrix));
    for(var i=0; i<6; i++) gl.drawArrays( gl.TRIANGLE_FAN, i*4, 4);
}



function quad(a, b, c, d) {
    pointsArray.push(basic_vertices[a]);
    texCoordsArray.push(texCoord[0]);

    pointsArray.push(basic_vertices[b]);
    texCoordsArray.push(texCoord[1]);

    pointsArray.push(basic_vertices[c]);
    texCoordsArray.push(texCoord[2]);

    pointsArray.push(basic_vertices[d]);
    texCoordsArray.push(texCoord[3]);
}


function cube() {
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

    projectionMatrix = ortho(ortho_left,ortho_right,-10.0, 10.0,-10.0,10.0);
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

    for(i=0; i<numHorseNodes; i++) initNodes(i);
    for(i=0; i<numRightGateNodes; i++) initNodes(i+14);
    for(i=0; i<numLeftGateNodes; i++) initNodes(i+20);

    var texSize = 1024;
    var image1 = new Array()

    for (var i = 0; i < texSize; i++)
        image1[i] = new Array();

    for (var i = 0; i < texSize; i++)
        for (var j = 0; j < texSize; j++)
            image1[i][j] = new Float32Array(4);

    for (var i = 0; i < texSize; i++)
        for (var j = 0; j < texSize; j++) {
            var c = (((i & 0x8) == 0) ^ ((j & 0x8) == 0));
            image1[i][j] = [c, c, c, 1];
        }

    var image2 = new Uint8Array(4*texSize*texSize);

    for (var i = 0; i < texSize; i++)
        for (var j = 0; j < texSize; j++)
            for(var k =0; k < 4; k++)
                image2[4*texSize*i + 4*j + k] = 255*image1[i][j][k];

    tBuffer = gl.createBuffer();
    gl.bindBuffer( gl.ARRAY_BUFFER, tBuffer );
    gl.bufferData( gl.ARRAY_BUFFER, flatten(texCoordsArray), gl.STATIC_DRAW );

    vTexCoord = gl.getAttribLocation( program, "vTexCoord" );
    gl.vertexAttribPointer( vTexCoord, 2, gl.FLOAT, false, 0, 0 );
    gl.enableVertexAttribArray( vTexCoord );

    texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);

    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR);

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, texSize, texSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, image2);
    gl.generateMipmap(gl.TEXTURE_2D);

    render();
}

var initialRender = true;

var render = function () {
    if (initialRender) {
        modelViewMatrix = mat4();  

        gl.clear(gl.COLOR_BUFFER_BIT);

        //traverseHorse(torsoId);
    
        traverseGate(rightPillarId);
        traverseGate(leftPillarId);

        setTimeout(function () {
            initialRender = false;
            requestAnimFrame(render); 
        }, 2000);

        return; 
    }

    horseModelPosition[0] += 0.2;
    angle += 1;

    oscillationAngle += oscillationSpeed;
    if (oscillationAngle >= 1 || oscillationAngle <= -60) {
        oscillationSpeed *= -1;
    }

    oscillationAngle2 += oscillationSpeed2;
    if (oscillationAngle2 >= 80 || oscillationAngle2 <= -60) {
        oscillationSpeed2 *= -1;
    }

    oscillationAngleNeck += oscillationSpeedNeck;
    if (oscillationAngleNeck >= 10 || oscillationAngleNeck <= -30) {
        oscillationSpeedNeck *= -1;
    }

    oscillationAngleRightFrontUpper += oscillationSpeedRightFrontUpper;
    if (oscillationAngleRightFrontUpper >= 100 || oscillationAngleRightFrontUpper <= -40) {
        oscillationSpeedRightFrontUpper *= -1;
    }

    oscillationAngleRightFrontLower += oscillationSpeedRightFrontLower;
    if (oscillationAngleRightFrontLower >= 1 || oscillationAngleRightFrontLower <= -60) {
        oscillationSpeedRightFrontLower *= -1;
    }

    oscillationAngleRightBackUpper += oscillationSpeedRightBackUpper;
    if (oscillationAngleRightBackUpper >= 40 || oscillationAngleRightBackUpper <= -100) {
        oscillationSpeedRightBackUpper *= -1;
    }

    oscillationAngleRightBackLower += oscillationSpeedRightBackLower;
    if (oscillationAngleRightBackLower >= 60 || oscillationAngleRightBackLower <= -1) {
        oscillationSpeedRightBackLower *= -1;
    }

    oscillationAngleLeftBackUpper += oscillationSpeedLeftBackUpper;
    if (oscillationAngleLeftBackUpper >= 60 || oscillationAngleLeftBackUpper <= -80) {
        oscillationSpeedLeftBackUpper *= -1;
    }

    oscillationAngleLeftBackLower += oscillationSpeedLeftBackLower;
    if (oscillationAngleLeftBackLower >= 60 || oscillationAngleLeftBackLower <= -1) {
        oscillationSpeedLeftBackLower *= -1;
    }

    oscillationAngleTail += oscillationSpeedTail;
    if (oscillationAngleTail >= 20 || oscillationAngleTail <= -1) {
        oscillationSpeedTail *= -1;
    }

    oscillationAngleRightUpperJoint += oscillationSpeedRightUpperJoint;
    if (oscillationAngleRightUpperJoint >= 1) {
        oscillationSpeedRightUpperJoint *= -1;
    } else if (oscillationAngleRightUpperJoint <= -100) {
        oscillationAngleRightUpperJoint = -100;
        oscillationSpeedRightUpperJoint = 0;
    }

    oscillationAngleRightLowerJoint += oscillationSpeedRightLowerJoint;
    if (oscillationAngleRightLowerJoint >= 1) {
        oscillationSpeedRightLowerJoint *= -1;
    } else if (oscillationAngleRightLowerJoint <= -100) {
        oscillationAngleRightLowerJoint = -100;
        oscillationSpeedRightLowerJoint = 0;
    }

    oscillationAngleLeftUpperJoint += oscillationSpeedLeftUpperJoint;
    if (oscillationAngleLeftUpperJoint >= 100) {
        oscillationSpeedLeftUpperJoint = 0;
        oscillationAngleLeftUpperJoint = 100;
    }

    oscillationAngleLeftLowerJoint += oscillationSpeedLeftLowerJoint;
    if (oscillationAngleLeftLowerJoint >= 100) {
        oscillationSpeedLeftLowerJoint = 0;
        oscillationAngleLeftLowerJoint = 100;
    }

    theta[leftFrontLowerLegId] = oscillationAngle;
    theta[leftFrontUpperLegId] = oscillationAngle2;
    theta[neckId] = oscillationAngleNeck;
    theta[rightFrontUpperLegId] = oscillationAngleRightFrontUpper;
    theta[rightFrontLowerLegId] = oscillationAngleRightFrontLower;
    theta[rightBackUpperLegId] = oscillationAngleRightBackUpper;
    theta[rightBackLowerLegId] = oscillationAngleRightBackLower;
    theta[leftBackUpperLegId] = oscillationAngleLeftBackUpper;
    theta[leftBackLowerLegId] = oscillationAngleLeftBackLower;
    theta[tailId] = oscillationAngleTail;
    theta[rightUpperJointId] = oscillationAngleRightUpperJoint;
    theta[rightLowerJointId] = oscillationAngleRightLowerJoint;
    theta[leftUpperJointId] = oscillationAngleLeftUpperJoint;
    theta[leftLowerJointId] = oscillationAngleLeftLowerJoint;

    gl.clear(gl.COLOR_BUFFER_BIT);
    
    // horse 모델 렌더링
    modelViewMatrix = mat4();  // modelViewMatrix 초기화
    horseModelPosition[0] += 0.01;  // 말 모델의 x축 위치를 업데이트
    var translationMatrix = translate(horseModelPosition);
    traverseHorse(torsoId, translationMatrix);
    
    // gate 모델 렌더링
    modelViewMatrix = mat4();  // modelViewMatrix 초기화
    traverseGate(rightPillarId);
    traverseGate(leftPillarId);

    ortho_left += 0.21;
    ortho_right += 0.21;

    projectionMatrix = ortho(ortho_left, ortho_right,-10.0, 10.0,-10.0,10.0);
    modelViewMatrix = mat4();

    modelViewMatrix = mult(rotate(0.0, 1, 0, 0), modelViewMatrix);
    modelViewMatrix = mult(rotate(angle, 0, 1, 0), modelViewMatrix);

    gl.uniformMatrix4fv(gl.getUniformLocation( program, "modelViewMatrix"), false, flatten(modelViewMatrix) );
    gl.uniformMatrix4fv( gl.getUniformLocation( program, "projectionMatrix"), false, flatten(projectionMatrix) );

    modelViewMatrixLoc = gl.getUniformLocation(program, "modelViewMatrix")

    requestAnimFrame(render);
}