module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({success:false,message:"Method not allowed."});
  }
  return res.status(200).json({success:true,service:"refund-api",message:"Vercel serverless API is running."});
};
