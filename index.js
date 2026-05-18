require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  PermissionsBitField
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// تخزين وقت الدخول
const checkIns = new Map();

// تخزين مجموع الساعات
let userHours = {};

client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {

  // تجاهل البوتات
  if (message.author.bot) return;

  // السماح لأمر توب بأي روم
  if (
    message.channel.id !== process.env.CHANNEL_ID &&
    message.content !== 'توب'
  ) return;

  // روم اللوق
  const logChannel = client.channels.cache.get(process.env.LOG_CHANNEL_ID);

  // =========================
  // تسجيل دخول
  // =========================
  if (message.content === 'د') {

    if (checkIns.has(message.author.id)) {
      return message.reply('❌ انت مسجل دخول بالفعل');
    }

    // حفظ وقت الدخول
    checkIns.set(message.author.id, Date.now());

    const embed = new EmbedBuilder()
      .setColor('Green')
      .setTitle('✅ تسجيل دخول')
      .setDescription(`تم تسجيل دخول ${message.author}`)
      .addFields({
        name: '🕒 الوقت',
        value: `<t:${Math.floor(Date.now() / 1000)}:T>`
      })
      .setFooter({
        text: 'T-Guard System'
      });

    // رد بالشات
    await message.reply({ embeds: [embed] });

    // إرسال اللوق
    if (logChannel) {
      await logChannel.send({ embeds: [embed] });
    }
  }

  // =========================
  // تسجيل خروج
  // =========================
  if (message.content === 'خ') {

    if (!checkIns.has(message.author.id)) {
      return message.reply('❌ انت مو مسجل دخول');
    }

    // حساب الوقت
    const loginTime = checkIns.get(message.author.id);
    const workedMs = Date.now() - loginTime;

    const hours = Math.floor(workedMs / 3600000);
    const minutes = Math.floor((workedMs % 3600000) / 60000);

    // حذف تسجيل الدخول
    checkIns.delete(message.author.id);

    // حفظ الساعات
    if (!userHours[message.author.id]) {
      userHours[message.author.id] = 0;
    }

    userHours[message.author.id] += workedMs;

    const embed = new EmbedBuilder()
      .setColor('Red')
      .setTitle('❌ تسجيل خروج')
      .setDescription(`تم تسجيل خروج ${message.author}`)
      .addFields(
        {
          name: '⏱️ المدة',
          value: `${hours} ساعة و ${minutes} دقيقة`
        },
        {
          name: '🕒 وقت الخروج',
          value: `<t:${Math.floor(Date.now() / 1000)}:T>`
        }
      )
      .setFooter({
        text: 'T-Guard System'
      });

    // رد بالشات
    await message.reply({ embeds: [embed] });

    // إرسال اللوق
    if (logChannel) {
      await logChannel.send({ embeds: [embed] });
    }
  }

  // =========================
  // التوب 10
  // =========================
  if (message.content === 'توب') {

    // التحقق من الأدمن
    const hasAdmin = message.member.permissions.has(
      PermissionsBitField.Flags.Administrator
    );

    // الرتب المسموح لها
    const allowedRoles = process.env.TOP_ROLE_IDS.split(',');

    const hasRole = message.member.roles.cache.some(role =>
      allowedRoles.includes(role.id)
    );

    // إذا ما عنده صلاحية
    if (!hasAdmin && !hasRole) {
      return message.reply('❌ ما عندك صلاحية تستخدم الأمر');
    }

    // إذا ما فيه بيانات
    if (Object.keys(userHours).length === 0) {
      return message.reply('❌ لا توجد بيانات ساعات');
    }

    // ترتيب التوب
    const sorted = Object.entries(userHours)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    let leaderboard = '';

    sorted.forEach((user, index) => {

      const userId = user[0];
      const totalMs = user[1];

      const hours = Math.floor(totalMs / 3600000);
      const minutes = Math.floor((totalMs % 3600000) / 60000);

      leaderboard += `#${index + 1} <@${userId}> — ${hours}h ${minutes}m\n`;
    });

    const embed = new EmbedBuilder()
      .setColor('Gold')
      .setTitle('🏆 Top 10 ')
      .setDescription(leaderboard)
      .setFooter({
        text: 'T-Guard Leaderboard'
      });

    await message.reply({
      content: '@everyone',
      embeds: [embed]
    });
  }

});

client.login(process.env.TOKEN);