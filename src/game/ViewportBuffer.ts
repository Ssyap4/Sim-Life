export type BufferSize={width:number;height:number;pixelRatio:number};
export function sameBufferSize(previous:BufferSize|null,next:BufferSize):boolean{
 return previous!==null&&previous.width===next.width&&previous.height===next.height&&previous.pixelRatio===next.pixelRatio;
}
