const localVideo = document.getElementById('localVideo');
const remoteVideo = document.getElementById('remoteVideo');
const socket = io();

let localStream;
let peerConnection;
const config = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

navigator.mediaDevices.getUserMedia({ video: true, audio: true })
  .then(stream => {
    localVideo.srcObject = stream;
    localStream = stream;
    socket.emit('ready');
  })
  .catch(error => {
    console.error('Error accessing media devices.', error);
  });

socket.on('offer', async (offer) => {
  peerConnection = new RTCPeerConnection(config);
  peerConnection.onicecandidate = e => {
    if (e.candidate) {
      socket.emit('candidate', e.candidate);
    }
  };
  peerConnection.ontrack = e => {
    remoteVideo.srcObject = e.streams[0];
  };
  localStream.getTracks().forEach(track => peerConnection.addTrack(track, localStream));
  await peerConnection.setRemoteDescription(offer);
  const answer = await peerConnection.createAnswer();
  await peerConnection.setLocalDescription(answer);
  socket.emit('answer', answer);
});

socket.on('answer', async (answer) => {
  await peerConnection.setRemoteDescription(answer);
});

socket.on('candidate', async (candidate) => {
  try {
    await peerConnection.addIceCandidate(candidate);
  } catch (e) {
    console.error(e);
  }
});

socket.on('ready', async () => {
  if (!peerConnection) {
    peerConnection = new RTCPeerConnection(config);
    peerConnection.onicecandidate = e => {
      if (e.candidate) {
        socket.emit('candidate', e.candidate);
      }
    };
    peerConnection.ontrack = e => {
      remoteVideo.srcObject = e.streams[0];
    };
    localStream.getTracks().forEach(track => peerConnection.addTrack(track, localStream));
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);
    socket.emit('offer', offer);
  }
});
