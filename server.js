const express = require("express")
const fs = require("fs")
const app = express()

app.use(express.json())
app.use(express.static("."))

let db = {
users:[],
products:[],
members:[],
orders:[]
}

function initUsers(){

if(db.users.length==0){

db.users.push({
username:"admin",
password:"admin123",
role:"admin"
})

for(let i=1;i<=10;i++){

db.users.push({
username:"cashier"+i,
password:"123456",
role:"cashier"
})

}

}

}

initUsers()

function memberLevel(member){

let m = member.monthSpend

if(m>=30) return "黑曜"
if(m>=25) return "黑金"
if(m>=20) return "黄金"
if(m>=15) return "白银"
return "普通"

}

function pointsRate(level){

return {
普通:3,
白银:4,
黄金:5,
黑金:6,
黑曜:7
}[level]

}

function checkDecay(){

let now = Date.now()

db.members.forEach(m=>{

if(!m.lastBuy) return

let diff = now - m.lastBuy

if(diff > 90*24*60*60*1000){

m.points = Math.floor(m.points*0.8)

}

})

}

setInterval(checkDecay,60000)

app.post("/login",(req,res)=>{

let u = db.users.find(x=>x.username==req.body.username && x.password==req.body.password)

if(!u) return res.json({ok:false})

res.json({ok:true,role:u.role})

})

app.get("/products",(req,res)=>{
res.json(db.products)
})

app.post("/addProduct",(req,res)=>{

db.products.push(req.body)

res.json({ok:true})

})

app.post("/addMember",(req,res)=>{

let m={
name:req.body.name,
points:0,
monthSpend:0,
level:"普通",
lastBuy:0
}

db.members.push(m)

res.json(m)

})

app.get("/members",(req,res)=>{
res.json(db.members)
})

app.post("/checkout",(req,res)=>{

let {member,total}=req.body

let m = db.members.find(x=>x.name==member)

if(m){

m.monthSpend += total

m.level = memberLevel(m)

let rate = pointsRate(m.level)

m.points += total*rate

m.lastBuy = Date.now()

}

db.orders.push(req.body)

res.json({ok:true})

})

app.get("/orders",(req,res)=>{
res.json(db.orders)
})

app.listen(3000,()=>{

console.log("POS系统运行 http://localhost:3000")

})
