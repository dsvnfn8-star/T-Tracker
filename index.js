require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  EmbedBuilder
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// تخزين وقت الدخول مؤقتاً
const checkIns = new Map();

client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {

  // تجاهل البوتات
  if (message.author.bot) return;

  // يشتغل فقط في الروم المحدد
  if (message.channel.id !== process.env.CHANNEL_ID) return;

  // =========================
  // تسجيل دخول
  // =========================
  if (message.content === 'د') {

    // اذا مسجل دخول من قبل
    if (checkIns.has(message.author.id)) {
      return message.reply('❌ انت مسجل دخول بالفعل');
    }

    // حفظ وقت الدخول
    checkIns.set(message.author.id, Date.now());

    const embed = new EmbedBuilder()
      .setColor('Green')
      .setTitle('✅ تسجيل دخول')
      .setDescription(`تم تسجيل دخول ${message.author}`)
      .addFields(
        {
          name: '🕒 الوقت',
          value: `<t:${Math.floor(Date.now() / 1000)}:T>`
        }
      )
      .setFooter({
        text: 'T-Guard System'
      });

    await message.reply({ embeds: [embed] });
  }

  // =========================
  // تسجيل خروج
  // =========================
  if (message.content === 'خ') {

    // اذا مو مسجل دخول
    if (!checkIns.has(message.author.id)) {
      return message.reply('❌ انت مو مسجل دخول');
    }

    // حساب الوقت
    const loginTime = checkIns.get(message.author.id);
    const workedMs = Date.now() - loginTime;

    const hours = Math.floor(workedMs / 3600000);
    const minutes = Math.floor((workedMs % 3600000) / 60000);

    // حذف تسجيله
    checkIns.delete(message.author.id);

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

    await message.reply({ embeds: [embed] });
  }

});

client.login(process.env.TOKEN);