'use strict'

var path = require('path')
var fs = require('fs')
var env = process.env.NODE_ENV || 'development'
var express = require('express')
var app = express()
var bodyParser = require('body-parser')

var distPath = path.join(__dirname, 'dist')

console.log('Serving frontend from:', distPath)
console.log('Dist exists:', fs.existsSync(distPath))

app.use(bodyParser.json())

app.use(bodyParser.urlencoded({
  extended: true
}))

// Log requests BEFORE serving static files
app.use(function(req, res, next) {
  console.log('REQUEST:', req.method, req.originalUrl)

  res.on('finish', function() {
    console.log('RESPONSE:', res.statusCode, req.originalUrl)
  })

  next()
})

// Serve frontend files
app.use(express.static(distPath))

var pTimeout = env === 'production' ? 60000 : 10000
var pInterval = env === 'production' ? 25000 : 10000

var server = require('http').Server(app)

var io = require('socket.io')(server, {
  pingTimeout: pTimeout,
  pingInterval: pInterval
})

var port = process.env.PORT || 3000

var routes = require('./routes')
routes(app, io)

var socketHandler = require('./socket/handler')

io.on('connect', function(socket) {
  socketHandler(io, socket)
})

server.listen(port, function() {
  console.log('App listening on port ' + port + '!')
})
