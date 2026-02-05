const mongoose = require('mongoose');
const User = require('./models/User');
const Delivery = require('./models/Delivery');
const config = require('./config');

// Sample delivery data for Coimbatore
const sampleDeliveries = [
    { pickupAddress: "Warehouse A, Peelamedu, Coimbatore", deliveryAddress: "123 Main Street, RS Puram, Coimbatore", priority: "normal", items: [{ name: "Electronics Package", quantity: 1 }] },
    { pickupAddress: "Warehouse A, Peelamedu, Coimbatore", deliveryAddress: "45 Gandhi Road, Gandhipuram, Coimbatore", priority: "high", items: [{ name: "Fashion Items", quantity: 3 }] },
    { pickupAddress: "Warehouse B, Singanallur, Coimbatore", deliveryAddress: "78 Race Course Road, Coimbatore", priority: "urgent", items: [{ name: "Medical Supplies", quantity: 2 }] },
    { pickupAddress: "Warehouse A, Peelamedu, Coimbatore", deliveryAddress: "22 Saibaba Colony Main Road, Coimbatore", priority: "normal", items: [{ name: "Books", quantity: 5 }] },
    { pickupAddress: "Warehouse B, Singanallur, Coimbatore", deliveryAddress: "90 Brookefields Mall, Coimbatore", priority: "normal", items: [{ name: "Home Decor", quantity: 2 }] },
    { pickupAddress: "Warehouse A, Peelamedu, Coimbatore", deliveryAddress: "15 Avinashi Road, Coimbatore", priority: "high", items: [{ name: "Kitchen Appliances", quantity: 1 }] },
    { pickupAddress: "Warehouse B, Singanallur, Coimbatore", deliveryAddress: "66 Tidel Park Road, Coimbatore", priority: "normal", items: [{ name: "Office Supplies", quantity: 4 }] },
    { pickupAddress: "Warehouse A, Peelamedu, Coimbatore", deliveryAddress: "33 Town Hall, Coimbatore", priority: "normal", items: [{ name: "Groceries", quantity: 10 }] },
];

const assignDeliveries = async () => {
    try {
        await mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam');
        console.log('Connected to DB');

        // 1. Get all drivers
        const drivers = await User.find({ role: 'driver' });
        if (drivers.length === 0) {
            console.error('No drivers found in the database. Please create drivers first.');
            process.exit(1);
        }
        console.log(`Found ${drivers.length} driver(s):`);
        drivers.forEach(d => console.log(`  - ${d.name} (${d._id})`));

        // 2. Check if there are any deliveries
        let existingDeliveries = await Delivery.find({});

        if (existingDeliveries.length === 0) {
            console.log('\n📦 No deliveries found. Creating sample deliveries...');

            // Need a collector to create deliveries - use admin or first manager
            let collector = await User.findOne({ role: 'admin' });
            if (!collector) {
                collector = await User.findOne({ role: 'manager' });
            }
            if (!collector) {
                collector = drivers[0]; // Fallback to first driver
            }

            // Create sample deliveries
            for (const delivery of sampleDeliveries) {
                await Delivery.create({
                    ...delivery,
                    collectorId: collector._id,
                    status: 'pending'
                });
            }
            console.log(`✅ Created ${sampleDeliveries.length} sample deliveries.`);

            // Refresh the list
            existingDeliveries = await Delivery.find({});
        }

        // 3. Get all unassigned deliveries
        const unassignedDeliveries = await Delivery.find({
            $or: [
                { driverId: null },
                { driverId: { $exists: false } }
            ]
        });

        if (unassignedDeliveries.length === 0) {
            console.log('\n✅ All deliveries are already assigned!');

            const allDeliveries = await Delivery.find({}).populate('driverId', 'name');
            console.log(`\n${allDeliveries.length} total deliveries:`);
            allDeliveries.forEach(d => {
                console.log(`  📦 ${d.pickupAddress} → ${d.deliveryAddress}`);
                console.log(`     Driver: ${d.driverId?.name || 'Unknown'} | Status: ${d.status} | Priority: ${d.priority}\n`);
            });
            process.exit(0);
        }

        console.log(`\n🚚 Found ${unassignedDeliveries.length} unassigned deliveries. Assigning now...`);

        // 4. Round-robin assignment to balance load across drivers
        let driverIndex = 0;
        const assignmentResults = [];

        for (const delivery of unassignedDeliveries) {
            const assignedDriver = drivers[driverIndex];

            await Delivery.findByIdAndUpdate(delivery._id, {
                driverId: assignedDriver._id,
                updatedAt: new Date()
            });

            assignmentResults.push({
                deliveryId: delivery._id,
                pickup: delivery.pickupAddress,
                delivery: delivery.deliveryAddress,
                priority: delivery.priority,
                assignedTo: assignedDriver.name
            });

            // Move to next driver (round-robin)
            driverIndex = (driverIndex + 1) % drivers.length;
        }

        console.log('\n✅ Assignment complete!\n');
        console.log('Assignments:');
        assignmentResults.forEach(r => {
            console.log(`  📦 ${r.pickup} → ${r.delivery}`);
            console.log(`     Assigned to: ${r.assignedTo} | Priority: ${r.priority}\n`);
        });

        // Summary by driver
        console.log('\n📊 Summary by Driver:');
        for (const driver of drivers) {
            const count = await Delivery.countDocuments({ driverId: driver._id });
            console.log(`  ${driver.name}: ${count} deliveries`);
        }

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

assignDeliveries();
