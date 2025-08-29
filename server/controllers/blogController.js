import { response } from "express";
import fs from "fs";
import { imagekit } from "../configs/imageKit.js";
import Blog from "../models/Blog.js";
import main from "../configs/gemini.js";
import { Comment } from "../models/Comment.js";

export const addBlog = async (req, res = response) => {
  const { subtitle, title, description, category, isPublished } = JSON.parse(
    req.body.blog
  );
  const imageFile = req.file;
  try {
    if (!title || !description || !category) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }
    const fileBuffer = fs.readFileSync(imageFile.path);
    const uploadResponse = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: "/blogs",
    });
    const optimizedImgUrl = imagekit.url({
      path: uploadResponse.filePath,
      transformation: [
        { quality: "auto" },
        { format: "webp" },
        { width: "1280" },
      ],
    });
    const image = optimizedImgUrl;
    const blog = await Blog.create({
      title,
      subtitle,
      description,
      category,
      image,
      isPublished,
    });
    return res
      .status(200)
      .json({ success: true, blog, message: "Blog added successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ isPublished: true });
    if (blogs.length == 0) {
      return res.status(404).json({
        success: false,
        message: "There are no blogs",
      });
    }
    return res.status(200).json({
      success: true,
      blogs,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export const getBlogById = async (req, res) => {
  try {
    const { blogId } = req.params;
    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }
    return res.status(200).json({
      success: true,
      blog,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteBlog = async (req, res) => {
  try {
    const { id } = req.body;
    const blog = await Blog.findByIdAndDelete(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }
    await Comment.deleteMany({ blog: id });
    return res.status(200).json({
      success: true,
      message: "Blog and its comments Deleted ",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export const toggleIsPublished = async (req, res) => {
  try {
    const { id } = req.body;

    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }
    blog.isPublished = !blog.isPublished;
    await blog.save();
    return res.status(200).json({
      success: true,
      message: "Blog updated ",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const addComment = async (req, res) => {
  try {
    const { blog, name, content } = req.body;
    await Comment.create({
      blog,
      name,
      content,
    });

    if (!blog || !name || !content) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Comment added for review ",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getBlogCommentById = async (req, res) => {
  try {
    const { blogId } = req.body;

    const comments = await Comment.find({
      blog: blogId,
      isApproved: true,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      comments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export const generateContent = async (req, res) => {
  try {
    const { prompt } = req.body;

    const content = await main(
      prompt +
        " Generate a blog content for this topic in a simple text format."
    );

    return res.json({
      success: true,
      content,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

