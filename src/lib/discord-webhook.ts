// Discord Webhook utility for sending notifications
// To use: Set DISCORD_WEBHOOK_URL in your .env.local file

interface DiscordEmbed {
  title?: string;
  description?: string;
  url?: string;
  color?: number;
  timestamp?: string;
  thumbnail?: {
    url: string;
  };
  image?: {
    url: string;
  };
  author?: {
    name: string;
    icon_url?: string;
  };
  fields?: {
    name: string;
    value: string;
    inline?: boolean;
  }[];
  footer?: {
    text: string;
    icon_url?: string;
  };
}

interface DiscordWebhookPayload {
  content?: string;
  username?: string;
  avatar_url?: string;
  embeds?: DiscordEmbed[];
}

const DISCORD_WEBHOOK_URL = process.env.NEXT_PUBLIC_DISCORD_WEBHOOK_URL;
const DISCORD_WEBHOOK_FACTIONS =
  process.env.NEXT_PUBLIC_DISCORD_WEBHOOK_FACTIONS;
const DISCORD_WEBHOOK_TRANSFERS =
  process.env.NEXT_PUBLIC_DISCORD_WEBHOOK_TRANSFERS;
const DISCORD_WEBHOOK_NEWS = process.env.NEXT_PUBLIC_DISCORD_WEBHOOK_NEWS;
const DISCORD_WEBHOOK_RUMORS = process.env.NEXT_PUBLIC_DISCORD_WEBHOOK_RUMORS;

export async function sendDiscordNotification(
  payload: DiscordWebhookPayload,
  webhookUrl?: string,
): Promise<boolean> {
  const url = webhookUrl || DISCORD_WEBHOOK_URL;

  if (!url) {
    console.warn("Discord webhook URL not configured");
    return false;
  }

  // Debug: log payload
  console.log("Discord payload:", JSON.stringify(payload, null, 2));

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...payload,
        username: payload.username || "IME Transfer Market",
        avatar_url:
          payload.avatar_url || "https://imetransfermarket.com/logo.png",
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Discord API error:", response.status, errorText);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error sending Discord notification:", error);
    return false;
  }
}

// Helper to completely clean embed - remove all undefined/null values
function cleanEmbed(embed: DiscordEmbed): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};

  // Only add defined values
  if (embed.title !== undefined && embed.title !== null)
    cleaned.title = embed.title;
  if (embed.description !== undefined && embed.description !== null)
    cleaned.description = embed.description;
  if (embed.url !== undefined && embed.url !== null) cleaned.url = embed.url;
  if (embed.color !== undefined && embed.color !== null)
    cleaned.color = embed.color;
  if (embed.timestamp !== undefined && embed.timestamp !== null)
    cleaned.timestamp = embed.timestamp;

  // Thumbnail only if url exists
  if (embed.thumbnail?.url) {
    cleaned.thumbnail = { url: embed.thumbnail.url };
  }

  // Image only if url exists
  if (embed.image?.url) {
    cleaned.image = { url: embed.image.url };
  }

  // Author only if name exists
  if (embed.author?.name) {
    cleaned.author = {
      name: embed.author.name,
      ...(embed.author.icon_url && { icon_url: embed.author.icon_url }),
    };
  }

  // Footer only if text exists
  if (embed.footer?.text) {
    cleaned.footer = {
      text: embed.footer.text,
      ...(embed.footer.icon_url && { icon_url: embed.footer.icon_url }),
    };
  }

  // Fields - filter out empty and ensure valid
  if (embed.fields && embed.fields.length > 0) {
    const validFields = embed.fields
      .filter(
        (f) =>
          f.name && f.value && f.name.trim() !== "" && f.value.trim() !== "",
      )
      .map((f) => ({
        name: f.name.substring(0, 256), // Discord limit
        value: f.value.substring(0, 1024), // Discord limit
        inline: !!f.inline,
      }));

    if (validFields.length > 0) {
      cleaned.fields = validFields;
    }
  }

  return cleaned;
}

// Pre-built notification functions

export async function notifyNewTransfer(
  playerName: string,
  fromFaction: string,
  toFaction: string,
  playerAvatar?: string,
  description?: string,
) {
  const embed: Record<string, unknown> = {
    title: "🔄 Transfer Baru",
    description:
      description ||
      `${playerName} berpindah dari **${fromFaction}** ke **${toFaction}**`,
    color: 0x22c55e,
    timestamp: new Date().toISOString(),
    fields: [
      { name: "Player", value: playerName, inline: true },
      { name: "Dari", value: fromFaction, inline: true },
      { name: "Ke", value: toFaction, inline: true },
    ],
    footer: { text: "IME Transfer Market" },
  };

  // Only add thumbnail if avatar exists and is valid HTTP URL
  if (
    playerAvatar &&
    playerAvatar.trim() !== "" &&
    playerAvatar.startsWith("http")
  ) {
    embed.thumbnail = { url: playerAvatar };
  }

  return sendDiscordNotification(
    {
      content: "@everyone Transfer player baru!",
      embeds: [embed],
    },
    DISCORD_WEBHOOK_TRANSFERS,
  );
}

export async function notifyNewFaction(
  factionName: string,
  factionType: string,
  factionLogo?: string,
  description?: string,
) {
  const embed: Record<string, unknown> = {
    title: "🏢 Faction Baru",
    description:
      description || `Faction baru **${factionName}** telah ditambahkan!`,
    color: 0x3b82f6,
    timestamp: new Date().toISOString(),
    fields: [
      { name: "Nama", value: factionName, inline: true },
      { name: "Tipe", value: factionType, inline: true },
    ],
    footer: { text: "IME Transfer Market" },
  };

  // Only add thumbnail if logo exists and is a valid HTTP URL (not base64 data URI)
  if (
    factionLogo &&
    factionLogo.trim() !== "" &&
    factionLogo.startsWith("http")
  ) {
    embed.thumbnail = { url: factionLogo };
  }

  return sendDiscordNotification(
    {
      content: "@everyone Faction baru telah dibuat!",
      embeds: [embed],
    },
    DISCORD_WEBHOOK_FACTIONS,
  );
}

export async function notifyNewNews(
  title: string,
  category: string,
  summary: string,
  newsImage?: string,
  newsId?: string,
) {
  const embed: Record<string, unknown> = {
    title: "📰 Berita Baru",
    description: summary,
    color: 0xf97316,
    timestamp: new Date().toISOString(),
    fields: [
      { name: "Judul", value: title, inline: false },
      { name: "Kategori", value: category, inline: true },
    ],
    footer: { text: "IME Transfer Market" },
  };

  // Only add url if newsId exists
  if (newsId) {
    embed.url = `https://imetransfermarket.com/news/${newsId}`;
  }

  // Only add image if newsImage exists and is valid HTTP URL
  if (newsImage && newsImage.trim() !== "" && newsImage.startsWith("http")) {
    embed.image = { url: newsImage };
  }

  return sendDiscordNotification(
    {
      content: "@everyone Berita terbaru!",
      embeds: [embed],
    },
    DISCORD_WEBHOOK_NEWS,
  );
}

export async function notifyNewRumor(
  playerName: string,
  targetFaction: string,
  percentage: number,
  playerPhoto?: string,
  rumorId?: string,
) {
  const embed: Record<string, unknown> = {
    title: "🔥 Rumor Transfer",
    description: `**${playerName}** dikabarkan akan bergabung dengan **${targetFaction}**`,
    color: 0xef4444,
    timestamp: new Date().toISOString(),
    fields: [
      { name: "Player", value: playerName, inline: true },
      { name: "Target Faction", value: targetFaction, inline: true },
      { name: "Tingkat Keyakinan", value: `${percentage}%`, inline: true },
    ],
    footer: { text: "IME Transfer Market" },
  };

  // Only add url if rumorId exists
  if (rumorId) {
    embed.url = `https://imetransfermarket.com/rumors/${rumorId}`;
  }

  // Only add thumbnail if playerPhoto exists and is valid HTTP URL
  if (
    playerPhoto &&
    playerPhoto.trim() !== "" &&
    playerPhoto.startsWith("http")
  ) {
    embed.thumbnail = { url: playerPhoto };
  }

  return sendDiscordNotification(
    {
      content: "@everyone Rumor transfer baru!",
      embeds: [embed],
    },
    DISCORD_WEBHOOK_RUMORS,
  );
}

export async function notifyNewMember(
  memberName: string,
  factionName: string,
  role: string,
  memberAvatar?: string,
) {
  const embed: Record<string, unknown> = {
    title: "👤 Member Baru",
    description: `**${memberName}** bergabung dengan **${factionName}** sebagai **${role}**`,
    color: 0x8b5cf6,
    timestamp: new Date().toISOString(),
    fields: [
      { name: "Nama", value: memberName, inline: true },
      { name: "Faction", value: factionName, inline: true },
      { name: "Role", value: role, inline: true },
    ],
    footer: { text: "IME Transfer Market" },
  };

  // Only add thumbnail if avatar exists and is valid HTTP URL
  if (
    memberAvatar &&
    memberAvatar.trim() !== "" &&
    memberAvatar.startsWith("http")
  ) {
    embed.thumbnail = { url: memberAvatar };
  }

  return sendDiscordNotification({
    content: "Member baru telah bergabung!",
    embeds: [embed],
  });
}
