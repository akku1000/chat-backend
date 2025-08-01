const express=require("express");
const dotenv=require("dotenv");
const {chats}=require("./data/data")
const connectDB=require("./config/db");
const userRoutes =require('./Routes/userRoutes');
const chatsRoutes =require('./Routes/chatsRoutes');
const messageRoutes =require('./Routes/messageRoutes');
const { notFound,errorHandler} = require("./middlewares/errorMiddleware")
const path=require('path')

dotenv.config();
connectDB();
const app=express();
app.use(express.json()); // to accept json data

app.get('/',(req,res)=>{
    res.send("API IS Running");
})

app.use('/api/user',userRoutes)
app.use('/api/chats',chatsRoutes);
app.use('/api/message',messageRoutes);
                                       //deploy
const __dirname1 = path.resolve();

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname1, "/frontend/build")));

  // app.get("*", (req, res) =>
  //   res.sendFile(path.resolve(__dirname1, "frontend", "build", "index.html"))
  // );
} else {
  app.get("/", (req, res) => {
    res.send("API is running..");
  });
} 
                                       //deploy
app.use(notFound)
app.use(errorHandler)

const PORT=process.env.PORT||5000;
const server=app.listen(5000,console.log(`server started on port ${PORT}`));

const io = require("socket.io")(server, {
  pingTimeout: 60000,
  cors: {
    origin: "http://localhost:5173",
    // credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("Connected to socket.io");
  socket.on("setup", (userData) => {
    socket.join(userData._id);
    // console.log(userData._id)
    socket.emit("connected");
  })
  socket.on("join chat", (room) => {
    socket.join(room);
    console.log("User Joined Room: " + room);
  });


  socket.on('typing',(room)=>socket.in(room).emit("typing"));

  socket.on('stop typing',(room)=>socket.in(room).emit("stop typing"));

  socket.on('new message',(newMessagesRecieved)=>{
    var chat=newMessagesRecieved.chat;
    if(!chat.users) return console.log("chat.user not defined");
    chat.users.forEach(user=>{
        if(user._id==newMessagesRecieved.sender._id) return;
        socket.in(user._id).emit("message recieved",newMessagesRecieved)
    })
  })

  socket.off("setup", () => {
    console.log("USER DISCONNECTED");
    socket.leave(userData._id);
  });
  });

