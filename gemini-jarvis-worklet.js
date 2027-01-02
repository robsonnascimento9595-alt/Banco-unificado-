/* Captura independente de áudio; nenhum detector local de fala. */
class BUJarvisCapture extends AudioWorkletProcessor{
 constructor(){super();this.buffer=new Float32Array(1024);this.length=0;}
 process(inputs){const channel=inputs[0]?.[0];if(channel){for(let i=0;i<channel.length;i++){this.buffer[this.length++]=channel[i];if(this.length===this.buffer.length){this.port.postMessage(this.buffer,[this.buffer.buffer]);this.buffer=new Float32Array(1024);this.length=0;}}}return true;}
}
registerProcessor('bu-jarvis-capture',BUJarvisCapture);
