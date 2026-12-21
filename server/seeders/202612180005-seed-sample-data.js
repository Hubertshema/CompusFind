'use strict';

const { randomUUID } = require('crypto');

module.exports = {
  async up(queryInterface) {
    if (process.env.NODE_ENV !== 'development') return;

    const existingCheck = await queryInterface.sequelize.query(
      `SELECT id FROM items WHERE title = 'Silver Dell XPS 13 Laptop' LIMIT 1`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (existingCheck.length > 0) return;

    const campuses = await queryInterface.sequelize.query(
      `SELECT id FROM campuses WHERE code = 'MAIN' LIMIT 1`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (campuses.length === 0) {
      throw new Error('Main campus must be seeded first.');
    }
    const campusId = campuses[0].id;

    const users = await queryInterface.sequelize.query(
      `SELECT id, email, role FROM users`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const userByEmail = Object.fromEntries(users.map((u) => [u.email, u.id]));

    const aliceId = userByEmail['alice.uwimana@campusfind.edu'];
    const brianId = userByEmail['brian.mugisha@campusfind.edu'];
    const claireId = userByEmail['claire.niyonsenga@campusfind.edu'];
    const adminId = process.env.SEED_ADMIN_EMAIL
      ? userByEmail[process.env.SEED_ADMIN_EMAIL]
      : null;

    if (!aliceId || !brianId || !claireId) {
      throw new Error('Sample student users must be seeded before sample data.');
    }

    const categories = await queryInterface.sequelize.query(
      `SELECT id, slug FROM categories`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c.id]));

    const now = new Date();
    const daysAgo = (d) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
    const dateStr = (d) => daysAgo(d).toISOString().split('T')[0];

    // 1. Sample Items (including matching LOST/FOUND pairs & varied statuses)
    const itemIds = {
      lostLaptop: randomUUID(),
      foundLaptop: randomUUID(),
      lostIdCard: randomUUID(),
      foundIdCard: randomUUID(),
      foundKeys: randomUUID(),
      lostBackpack: randomUUID(),
      foundBottle: randomUUID(),
      recoveredJacket: randomUUID(),
      returnedCalculator: randomUUID(),
      lostHeadphones: randomUUID(),
    };

    await queryInterface.bulkInsert('items', [
      {
        id: itemIds.lostLaptop,
        user_id: aliceId,
        campus_id: campusId,
        category_id: catBySlug['electronics'],
        type: 'LOST',
        status: 'OPEN',
        title: 'Silver Dell XPS 13 Laptop',
        description:
          'Lost my silver Dell XPS 13 laptop in a grey sleeve near the Main Library study pods. Has a blue university sticker on the lid.',
        location: 'Main Library 2nd Floor',
        item_date: dateStr(1),
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
      {
        id: itemIds.foundLaptop,
        user_id: brianId,
        campus_id: campusId,
        category_id: catBySlug['electronics'],
        type: 'FOUND',
        status: 'OPEN',
        title: 'Dell XPS 13 Silver Laptop in Grey Sleeve',
        description:
          'Found a silver Dell XPS laptop inside a grey fabric sleeve on a table in the Main Library 2nd floor.',
        location: 'Main Library 2nd Floor',
        item_date: dateStr(1),
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
      {
        id: itemIds.lostIdCard,
        user_id: brianId,
        campus_id: campusId,
        category_id: catBySlug['ids-cards'],
        type: 'LOST',
        status: 'OPEN',
        title: 'Student ID Card & Library Pass',
        description:
          'Dropped my student ID card holder with a blue lanyard somewhere between the cafeteria and Science Block.',
        location: 'Student Cafeteria Walkway',
        item_date: dateStr(2),
        created_at: daysAgo(2),
        updated_at: daysAgo(2),
      },
      {
        id: itemIds.foundIdCard,
        user_id: claireId,
        campus_id: campusId,
        category_id: catBySlug['ids-cards'],
        type: 'FOUND',
        status: 'CLAIMED',
        title: 'Student ID Card on Blue Lanyard',
        description:
          'Picked up a student ID card with a blue lanyard outside the Student Cafeteria entrance.',
        location: 'Student Cafeteria Entrance',
        item_date: dateStr(2),
        created_at: daysAgo(2),
        updated_at: daysAgo(2),
      },
      {
        id: itemIds.foundKeys,
        user_id: aliceId,
        campus_id: campusId,
        category_id: catBySlug['keys'],
        type: 'FOUND',
        status: 'OPEN',
        title: 'Set of 3 Dorm Keys with Green Keychain',
        description:
          'Found a set of three silver keys attached to a green rubber keychain in Lecture Hall B.',
        location: 'Engineering Lecture Hall B',
        item_date: dateStr(3),
        created_at: daysAgo(3),
        updated_at: daysAgo(3),
      },
      {
        id: itemIds.lostBackpack,
        user_id: claireId,
        campus_id: campusId,
        category_id: catBySlug['bags-backpacks'],
        type: 'LOST',
        status: 'OPEN',
        title: 'Black North Face Backpack',
        description:
          'Left my black North Face backpack near the basketball court bleachers. Contains notebooks and a pencil case.',
        location: 'Sports Complex Bleachers',
        item_date: dateStr(3),
        created_at: daysAgo(3),
        updated_at: daysAgo(3),
      },
      {
        id: itemIds.foundBottle,
        user_id: brianId,
        campus_id: campusId,
        category_id: catBySlug['sports-bottles'],
        type: 'FOUND',
        status: 'OPEN',
        title: 'Matte Black Insulated Water Bottle',
        description:
          'Found a 750ml matte black stainless steel water bottle left at the Gym reception bench.',
        location: 'Campus Gym Reception',
        item_date: dateStr(4),
        created_at: daysAgo(4),
        updated_at: daysAgo(4),
      },
      {
        id: itemIds.recoveredJacket,
        user_id: aliceId,
        campus_id: campusId,
        category_id: catBySlug['clothing-accessories'],
        type: 'LOST',
        status: 'RECOVERED',
        title: 'Navy Blue Denim Jacket',
        description:
          'Left my navy blue denim jacket in Auditorium 101 after the afternoon seminar.',
        location: 'Auditorium 101',
        item_date: dateStr(6),
        created_at: daysAgo(6),
        updated_at: daysAgo(5),
      },
      {
        id: itemIds.returnedCalculator,
        user_id: claireId,
        campus_id: campusId,
        category_id: catBySlug['books-stationery'],
        type: 'FOUND',
        status: 'RETURNED',
        title: 'Casio FX-991EX Scientific Calculator',
        description:
          'Found a Casio scientific calculator on desk 14 in Math Lab 3 after the morning exam.',
        location: 'Math Lab 3',
        item_date: dateStr(7),
        created_at: daysAgo(7),
        updated_at: daysAgo(6),
      },
      {
        id: itemIds.lostHeadphones,
        user_id: brianId,
        campus_id: campusId,
        category_id: catBySlug['electronics'],
        type: 'LOST',
        status: 'OPEN',
        title: 'Sony WH-1000XM4 Wireless Headphones',
        description:
          'Lost black Sony over-ear headphones in a hard carrying case at the Computer Science Lab.',
        location: 'Computer Science Lab 2',
        item_date: dateStr(1),
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
    ]);

    // 1b. Sample Item Images
    await queryInterface.bulkInsert('item_images', [
      {
        id: randomUUID(),
        item_id: itemIds.lostLaptop,
        image_url: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80',
        public_id: 'campusfind/samples/dell-xps-lost',
        is_primary: true,
        sort_order: 0,
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
      {
        id: randomUUID(),
        item_id: itemIds.foundLaptop,
        image_url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80',
        public_id: 'campusfind/samples/dell-xps-found',
        is_primary: true,
        sort_order: 0,
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
      {
        id: randomUUID(),
        item_id: itemIds.foundKeys,
        image_url: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=900&q=80',
        public_id: 'campusfind/samples/dorm-keys-found',
        is_primary: true,
        sort_order: 0,
        created_at: daysAgo(3),
        updated_at: daysAgo(3),
      },
      {
        id: randomUUID(),
        item_id: itemIds.lostBackpack,
        image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
        public_id: 'campusfind/samples/black-backpack-lost',
        is_primary: true,
        sort_order: 0,
        created_at: daysAgo(3),
        updated_at: daysAgo(3),
      },
      {
        id: randomUUID(),
        item_id: itemIds.foundBottle,
        image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
        public_id: 'campusfind/samples/water-bottle-found',
        is_primary: true,
        sort_order: 0,
        created_at: daysAgo(4),
        updated_at: daysAgo(4),
      },
      {
        id: randomUUID(),
        item_id: itemIds.recoveredJacket,
        image_url: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=900&q=80',
        public_id: 'campusfind/samples/denim-jacket-recovered',
        is_primary: true,
        sort_order: 0,
        created_at: daysAgo(6),
        updated_at: daysAgo(6),
      },
      {
        id: randomUUID(),
        item_id: itemIds.returnedCalculator,
        image_url: 'https://images.unsplash.com/photo-1574607383476-f517f260d30b?auto=format&fit=crop&w=900&q=80',
        public_id: 'campusfind/samples/calculator-returned',
        is_primary: true,
        sort_order: 0,
        created_at: daysAgo(7),
        updated_at: daysAgo(7),
      },
      {
        id: randomUUID(),
        item_id: itemIds.lostHeadphones,
        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
        public_id: 'campusfind/samples/headphones-lost',
        is_primary: true,
        sort_order: 0,
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
    ]);

    // 2. Sample Claims
    await queryInterface.bulkInsert('claims', [
      {
        id: randomUUID(),
        item_id: itemIds.foundLaptop,
        claimant_id: aliceId,
        reviewer_id: null,
        description: 'This is my Dell XPS 13 laptop that I left at the Main Library 2nd floor.',
        verification_details: 'Blue university sticker on top lid, lock screen is a sunset photo.',
        status: 'PENDING',
        review_note: null,
        reviewed_at: null,
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
      {
        id: randomUUID(),
        item_id: itemIds.foundIdCard,
        claimant_id: brianId,
        reviewer_id: claireId,
        description: 'That is my student ID card on the blue lanyard.',
        verification_details: 'Student ID number STU-2026-102, name Brian Mugisha.',
        status: 'APPROVED',
        review_note: 'Verified student ID photo and number.',
        reviewed_at: daysAgo(1),
        created_at: daysAgo(2),
        updated_at: daysAgo(1),
      },
    ]);

    // 3. Sample Conversations & Messages
    const conv1Id = randomUUID();
    const conv2Id = randomUUID();

    await queryInterface.bulkInsert('conversations', [
      {
        id: conv1Id,
        item_id: itemIds.foundLaptop,
        campus_id: campusId,
        last_message_at: daysAgo(0),
        created_at: daysAgo(1),
        updated_at: daysAgo(0),
      },
      {
        id: conv2Id,
        item_id: itemIds.foundIdCard,
        campus_id: campusId,
        last_message_at: daysAgo(1),
        created_at: daysAgo(2),
        updated_at: daysAgo(1),
      },
    ]);

    await queryInterface.bulkInsert('conversation_participants', [
      { id: randomUUID(), conversation_id: conv1Id, user_id: aliceId, last_read_at: daysAgo(1), created_at: daysAgo(1), updated_at: daysAgo(1) },
      { id: randomUUID(), conversation_id: conv1Id, user_id: brianId, last_read_at: daysAgo(0), created_at: daysAgo(1), updated_at: daysAgo(0) },
      { id: randomUUID(), conversation_id: conv2Id, user_id: brianId, last_read_at: daysAgo(1), created_at: daysAgo(2), updated_at: daysAgo(1) },
      { id: randomUUID(), conversation_id: conv2Id, user_id: claireId, last_read_at: daysAgo(1), created_at: daysAgo(2), updated_at: daysAgo(1) },
    ]);

    await queryInterface.bulkInsert('messages', [
      {
        id: randomUUID(),
        conversation_id: conv1Id,
        sender_id: aliceId,
        content: 'Hi Brian! I saw your Found report for the Dell XPS 13. I think it might be mine.',
        is_read: true,
        read_at: daysAgo(1),
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
      {
        id: randomUUID(),
        conversation_id: conv1Id,
        sender_id: brianId,
        content: 'Hi Alice! I submitted it to the library desk. Can you confirm the sticker or wallpaper?',
        is_read: false,
        read_at: null,
        created_at: daysAgo(0),
        updated_at: daysAgo(0),
      },
      {
        id: randomUUID(),
        conversation_id: conv2Id,
        sender_id: brianId,
        content: 'Thanks for finding my ID card Claire! Where can I pick it up?',
        is_read: true,
        read_at: daysAgo(1),
        created_at: daysAgo(2),
        updated_at: daysAgo(1),
      },
      {
        id: randomUUID(),
        conversation_id: conv2Id,
        sender_id: claireId,
        content: 'You are welcome! I can meet you at the Student Center desk at 1pm.',
        is_read: true,
        read_at: daysAgo(1),
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
    ]);

    // 4. Sample Notifications
    await queryInterface.bulkInsert('notifications', [
      {
        id: randomUUID(),
        user_id: aliceId,
        type: 'NEW_MESSAGE',
        title: 'New message from Brian Mugisha',
        message: 'Hi Alice! I submitted it to the library desk. Can you confirm the sticker or wallpaper?',
        reference_type: 'CONVERSATION',
        reference_id: conv1Id,
        is_read: false,
        read_at: null,
        created_at: daysAgo(0),
        updated_at: daysAgo(0),
      },
      {
        id: randomUUID(),
        user_id: aliceId,
        type: 'POSSIBLE_MATCH',
        title: 'Possible match found for your lost item',
        message: 'A found Dell XPS 13 Silver Laptop in Grey Sleeve matches your lost report.',
        reference_type: 'ITEM',
        reference_id: itemIds.foundLaptop,
        is_read: false,
        read_at: null,
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
      {
        id: randomUUID(),
        user_id: brianId,
        type: 'NEW_CLAIM',
        title: 'New ownership claim submitted',
        message: 'Alice Uwimana submitted a claim for "Dell XPS 13 Silver Laptop in Grey Sleeve".',
        reference_type: 'ITEM',
        reference_id: itemIds.foundLaptop,
        is_read: false,
        read_at: null,
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
      {
        id: randomUUID(),
        user_id: brianId,
        type: 'CLAIM_APPROVED',
        title: 'Ownership claim approved',
        message: 'Your claim for "Student ID Card on Blue Lanyard" was approved.',
        reference_type: 'ITEM',
        reference_id: itemIds.foundIdCard,
        is_read: true,
        read_at: daysAgo(1),
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
    ]);

    // 5. Sample Moderation Reports for Admin Dashboard
    await queryInterface.bulkInsert('reports', [
      {
        id: randomUUID(),
        reporter_id: claireId,
        campus_id: campusId,
        target_type: 'ITEM',
        target_id: itemIds.lostHeadphones,
        reason: 'Duplicate or unclear location',
        details: 'Please confirm whether the headphones were lost in Lab 1 or Lab 2.',
        status: 'PENDING',
        reviewed_by: null,
        resolution_note: null,
        reviewed_at: null,
        created_at: daysAgo(1),
        updated_at: daysAgo(1),
      },
      {
        id: randomUUID(),
        reporter_id: aliceId,
        campus_id: campusId,
        target_type: 'ITEM',
        target_id: itemIds.foundBottle,
        reason: 'Resolved test report',
        details: 'Verified item is genuine and held at gym reception.',
        status: 'RESOLVED',
        reviewed_by: adminId || null,
        resolution_note: 'Confirmed with gym reception.',
        reviewed_at: daysAgo(2),
        created_at: daysAgo(3),
        updated_at: daysAgo(2),
      },
    ]);
  },

  async down(queryInterface) {
    if (process.env.NODE_ENV !== 'development') return;

    await queryInterface.bulkDelete('reports', null, {});
    await queryInterface.bulkDelete('notifications', null, {});
    await queryInterface.bulkDelete('messages', null, {});
    await queryInterface.bulkDelete('conversation_participants', null, {});
    await queryInterface.bulkDelete('conversations', null, {});
    await queryInterface.bulkDelete('claims', null, {});
    await queryInterface.bulkDelete('item_images', {
      public_id: [
        'campusfind/samples/dell-xps-lost',
        'campusfind/samples/dell-xps-found',
        'campusfind/samples/dorm-keys-found',
        'campusfind/samples/black-backpack-lost',
        'campusfind/samples/water-bottle-found',
        'campusfind/samples/denim-jacket-recovered',
        'campusfind/samples/calculator-returned',
        'campusfind/samples/headphones-lost',
      ],
    });
    await queryInterface.bulkDelete('items', {
      title: [
        'Silver Dell XPS 13 Laptop',
        'Dell XPS 13 Silver Laptop in Grey Sleeve',
        'Student ID Card & Library Pass',
        'Student ID Card on Blue Lanyard',
        'Set of 3 Dorm Keys with Green Keychain',
        'Black North Face Backpack',
        'Matte Black Insulated Water Bottle',
        'Navy Blue Denim Jacket',
        'Casio FX-991EX Scientific Calculator',
        'Sony WH-1000XM4 Wireless Headphones',
      ],
    });
  },
};
