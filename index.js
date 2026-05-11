import express from express;
import bcrypt from bcryptjs;
import mongoose from mongoose;
import jwt from jsonwebtoken;
import dotenv from dotenv;
import User  from "./userModel.js";
dotenv.config();

const createToken = (id)=>
{
    return jwt.sign(
        {id},
        process.env.JWT_SECRET,
        {expiresIn:"7d"}
    )
}
const app = express();
app.use(express.json());
app.get("/",(req,res)=>
{
    res.send("Home page")
})
app.get("/register",(req,res)=>
{
    res.send("register page")
})
app.post("/register",async (req,res)=>
{
    try{

  
    const [username,password] = req.body;
    const existingUser = await User.findOne({username});

    if(existingUser)
    {
        return res.status(400).json(
            {
                message:"user already exists"
            }
        )
    }
    const hashed = await bcrypt.hash(password,12);
    const user = await User.create({username,password:hashed})
    res.status(201).json(
        {
            message:"user created successfully"
        }
    )

  }
  catch(error )
  {
    res.status(500).json(
        {
            message :error.message
        }
    )
  }

})
app.post("/login", async (req,res)=>{
    try
    {
        const [username,password] = req.body;
        const user = await User.findOne({username});
        if(!user)
        {
            return res.status(400).json(
                {
                    message:"Invalid credentials"
                }
            )
        }
        const isMatch = bcrypt.compare(
            password,user.password
        );
        if(!isMatch)
        {
          return res.status(400).json(
                {
                    message:"Invalid credentials"
                }  );
        }
        res.status(201).json(
            {
                _id = user._id ,
                name : user.username
                token : createToken (user._id),
                message:"Login Successful"
            }
        )
    }
    catch(error )
  {
    res.status(500).json(
        {
            message :error.message
        }
    )
  }

})
app.get("/login",(req,res)=>
{
    res.send("login page")
})
app.get("/getProfile",async (req,res)=>
{
    const user = await User.findbyId(req.user.id)
    .select("password");
    res.json(user);
})

app.listen(8080,
    (req,res)=>
    {
        res.log(" listening on port 8080 :\n");
    }
)