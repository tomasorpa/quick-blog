import express, { Router } from "express";
import  {addBlog, addComment, deleteBlog, generateContent, getAllBlogs, getBlogById, getBlogCommentById, toggleIsPublished } from "../controllers/blogController.js";
import auth from "../middlewares/auth.js";
import { upload } from "../middlewares/multer.js";

const blogRouter = Router();

blogRouter.post("/add", upload.single("image"), auth, addBlog);
blogRouter.get("/all", getAllBlogs);
blogRouter.get("/:blogId", getBlogById);
blogRouter.delete("/delete",auth, deleteBlog);
blogRouter.put("/toggle", auth,toggleIsPublished);
blogRouter.post("/add-comment", addComment);
blogRouter.post("/comments", getBlogCommentById);
blogRouter.post("/generate", auth,generateContent);

export default blogRouter