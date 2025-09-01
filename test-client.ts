import io from 'socket.io-client';

// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
const socket = io('http://localhost:3000', { transports: ['websocket'] });

// eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
socket.on('connect', () => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  console.log('✅ connected', socket.id);
});

// eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
socket.on('connect_error', (err: Error) => {
  console.error('❌ connect_error', err.message);
});

// eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
socket.on('todoCreated', (data: any) => console.log('📢 todoCreated', data));
// eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
socket.on('todoUpdated', (data: any) => console.log('📢 todoUpdated', data));
// eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
socket.on('todoDeleted', (data: any) => console.log('📢 todoDeleted', data));
