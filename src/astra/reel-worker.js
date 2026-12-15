import { arrangeReel } from './reel.js'

self.onmessage = ({data:{tempo, score}}) => {
  const music=arrangeReel(tempo,score)
  self.postMessage(music,[music.left.buffer,music.right.buffer])
}
