const prisma = require("../prisma");

// Get all products
exports.getAllProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      select: {
        id: true,
        title: true,
        description: true,
        priceFils: true,
        stock: true,
        isActive: true,
        createdAt: true
      }
    });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get product by ID
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        priceFils: true,
        stock: true,
        isActive: true,
        createdAt: true
      }
    });
    
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create product
exports.createProduct = async (req, res) => {
  try {
    const { title, description, priceFils, stock } = req.body;
    
    const product = await prisma.product.create({
      data: {
        title,
        description,
        priceFils: parseInt(priceFils),
        stock: parseInt(stock) || 0
      },
      select: {
        id: true,
        title: true,
        description: true,
        priceFils: true,
        stock: true,
        isActive: true,
        createdAt: true
      }
    });
    
    res.json({ message: "Product created successfully", product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update product
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, priceFils, stock, isActive } = req.body;
    
    const existingProduct = await prisma.product.findUnique({ where: { id } });
    if (!existingProduct) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    const updateData = {};
    if (title) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (priceFils) updateData.priceFils = parseInt(priceFils);
    if (stock !== undefined) updateData.stock = parseInt(stock);
    if (isActive !== undefined) updateData.isActive = isActive;
    
    const updatedProduct = await prisma.product.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        title: true,
        description: true,
        priceFils: true,
        stock: true,
        isActive: true,
        createdAt: true
      }
    });
    
    res.json({ message: "Product updated successfully", product: updatedProduct });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete product (soft delete)
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    const existingProduct = await prisma.product.findUnique({ where: { id } });
    if (!existingProduct) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    await prisma.product.update({
      where: { id },
      data: { isActive: false }
    });
    
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
