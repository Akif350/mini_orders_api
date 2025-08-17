const prisma = require("../prisma");

// Get all orders
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true
          }
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                priceFils: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get order by ID
exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true
          }
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                description: true,
                priceFils: true
              }
            }
          }
        }
      }
    });
    
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create order
exports.createOrder = async (req, res) => {
  try {
    const { userId, items } = req.body;
    
    // Validate user exists
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    // Calculate total and validate items
    let totalFils = 0;
    const orderItems = [];
    
    for (const item of items) {
      const product = await prisma.product.findUnique({ 
        where: { id: item.productId },
        select: { id: true, title: true, priceFils: true, stock: true, isActive: true }
      });
      
      if (!product) {
        return res.status(404).json({ message: `Product ${item.productId} not found` });
      }
      
      if (!product.isActive) {
        return res.status(400).json({ message: `Product ${product.title} is not available` });
      }
      
      if (product.stock < item.qty) {
        return res.status(400).json({ message: `Insufficient stock for ${product.title}` });
      }
      
      const lineTotal = product.priceFils * item.qty;
      totalFils += lineTotal;
      
      orderItems.push({
        productId: item.productId,
        qty: item.qty,
        unitPriceFils: product.priceFils,
        lineTotalFils: lineTotal
      });
    }
    
    // Create order with items in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create the order
      const newOrder = await tx.order.create({
        data: {
          userId,
          totalFils,
          items: {
            create: orderItems
          }
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true
            }
          },
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  title: true,
                  priceFils: true
                }
              }
            }
          }
        }
      });
      
      // Update product stock
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.qty
            }
          }
        });
      }
      
      return newOrder;
    });
    
    res.json({ message: "Order created successfully", order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const existingOrder = await prisma.order.findUnique({ where: { id } });
    if (!existingOrder) {
      return res.status(404).json({ message: "Order not found" });
    }
    
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true
          }
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                priceFils: true
              }
            }
          }
        }
      }
    });
    
    res.json({ message: "Order status updated successfully", order: updatedOrder });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete order
exports.deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    
    const existingOrder = await prisma.order.findUnique({ 
      where: { id },
      include: { items: true }
    });
    
    if (!existingOrder) {
      return res.status(404).json({ message: "Order not found" });
    }
    
    // Restore product stock if order is cancelled
    if (existingOrder.status === 'PENDING' || existingOrder.status === 'CANCELLED') {
      await prisma.$transaction(async (tx) => {
        // Delete the order (this will cascade delete order items)
        await tx.order.delete({ where: { id } });
        
        // Restore product stock
        for (const item of existingOrder.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: {
                increment: item.qty
              }
            }
          });
        }
      });
    } else {
      // For paid/fulfilled orders, just mark as cancelled
      await prisma.order.update({
        where: { id },
        data: { status: 'CANCELLED' }
      });
    }
    
    res.json({ message: "Order deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get orders by user
exports.getOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                priceFils: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
