import { Server } from "socket.io";

const io = new Server({ 
    cors:{
        origin: "http://localhost:5173", 
        optionsSuccessStatus: 200,
        credentials: true,}
});


let onlineUsers=[]

const addNewUser=(username,socketId)=>{
    !onlineUsers.some((user)=>user.username==username) &&
        onlineUsers.push({username, socketId })
}

const removeUser= (socketId)=>{
    onlineUsers=onlineUsers.filter((user)=>user.socketId !== socketId)
}

const getUser=(username)=>{
    return onlineUsers.find((user)=> user.username === username)
}

io.on("connection", (socket) => {
    console.log('left')
    socket.on("newUser",(username)=>{
        addNewUser(username, socket.id)
    })
    socket.on("sendNotification",({senderName,receiverName,editorReceiver,type})=>{
        const receiver= getUser(receiverName)
        const editor= getUser(editorReceiver)
        console.log(senderName,receiverName,editorReceiver,type)
        if (editor && editor.socketId  ) {

            io.to(editor.socketId).emit("getNotification", {
                senderName,
                type,
            });
            if(receiver && receiver.socketId){
            io.to(receiver.socketId).emit("getNotification", {
                    senderName,
                    type,
                });
                console.log(receiver)
        }}
        else if(receiver && receiver.socketId){
            io.to(receiver.socketId).emit("getNotification", {
                senderName,
                type,
            });
            if (editor && editor.socketId  ) {

                io.to(editor.socketId).emit("getNotification", {
                    senderName,
                    type,
                });
        }}
        else {
            console.log(`Receiver ${receiverName} not found or has no socketId.`);
            // Handle the case where receiver is not found or has no socketId
        }
    })
    // socket.on("sendNotification",({senderName,receiverName,type})=>{
    //     const receiver= getUser(receiverName)
    //     if (receiver && receiver.socketId) {
    //         io.to(receiver.socketId).emit("getNotification", {
    //             senderName,
    //             type,
    //         });
    //     } else {
    //         console.log(`Receiver ${receiverName} not found or has no socketId.`);
    //         // Handle the case where receiver is not found or has no socketId
    //     }
    // })
    


    socket.on("disconnect",()=>{
        console.log('left')
        removeUser(socket.id)
    })
});

io.listen(5001);