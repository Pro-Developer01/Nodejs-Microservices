const EventEmitter = require("events");

const buf = Buffer.from('Hello Node.js');
console.log('Buffer:', buf);
console.log('String:', buf.toString());


const eventEmitter = new EventEmitter();

// Multiple listeners for same event
eventEmitter.on('data-received', (data) => {
  console.log('Listener 1:', data);
});

eventEmitter.on('data-received', (data) => {
  console.log('Listener 2:', data);
});

eventEmitter.on('data-received', (data) => {
  console.log('Listener 3:', data);
});

// All listeners execute
eventEmitter.emit('data-received', 'Hello World');