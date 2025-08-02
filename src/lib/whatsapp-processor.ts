export interface ChatMessage {
  user: string;
  message: string;
  date: Date;
  onlyDate: string;
  year: number;
  monthNum: number;
  month: string;
  day: number;
  dayName: string;
  hour: number;
  minute: number;
  period: string;
}

export interface ChatStats {
  numMessages: number;
  words: number;
  numMediaMessages: number;
  numLinks: number;
}

export interface TimelineData {
  time: string;
  message: number;
}

export interface WordFrequency {
  word: string;
  count: number;
}

export interface EmojiData {
  emoji: string;
  count: number;
}

export class WhatsAppProcessor {
  private stopWords: Set<string>;

  constructor() {
    // Basic stop words for English and Hinglish
    this.stopWords = new Set([
      "the",
      "a",
      "an",
      "and",
      "or",
      "but",
      "in",
      "on",
      "at",
      "to",
      "for",
      "of",
      "with",
      "by",
      "is",
      "are",
      "was",
      "were",
      "be",
      "been",
      "being",
      "have",
      "has",
      "had",
      "do",
      "does",
      "did",
      "will",
      "would",
      "could",
      "should",
      "may",
      "might",
      "must",
      "can",
      "this",
      "that",
      "these",
      "those",
      "i",
      "you",
      "he",
      "she",
      "it",
      "we",
      "they",
      "me",
      "him",
      "her",
      "us",
      "them",
      "my",
      "your",
      "his",
      "her",
      "its",
      "our",
      "their",
      "mine",
      "yours",
      "hers",
      "ours",
      "theirs",
      "myself",
      "yourself",
      "himself",
      "herself",
      "itself",
      "ourselves",
      "yourselves",
      "themselves",
      "what",
      "which",
      "who",
      "whom",
      "whose",
      "where",
      "when",
      "why",
      "how",
      "all",
      "any",
      "both",
      "each",
      "few",
      "more",
      "most",
      "other",
      "some",
      "such",
      "no",
      "nor",
      "not",
      "only",
      "own",
      "same",
      "so",
      "than",
      "too",
      "very",
      "s",
      "t",
      "just",
      "don",
      "should",
      "now",
      "okay",
      "ok",
      "yes",
      "no",
      "hai",
      "nahi",
      "aur",
      "ki",
      "ka",
      "ke",
      "ko",
      "se",
      "mein",
      "me",
      "tu",
      "tum",
      "hum",
      "yeh",
      "woh",
      "kya",
      "kaise",
      "kab",
      "kahan",
      "kyun",
    ]);
  }

  preprocess(data: string): ChatMessage[] {
    const pattern = /\d{1,2}\/\d{1,2}\/\d{2,4},\s\d{1,2}:\d{2}\s-\s/;
    const messages = data.split(pattern).slice(1);
    const dates = data.match(new RegExp(pattern, "g")) || [];

    const processedMessages: ChatMessage[] = [];

    for (let i = 0; i < Math.min(messages.length, dates.length); i++) {
      const messageText = messages[i];
      const dateStr = dates[i];

      // Parse date
      const cleanDateStr = dateStr.replace(" - ", "");
      const date = this.parseDate(cleanDateStr);

      // Extract user and message
      const userMessageMatch = messageText.match(/([\w\W]+?):\s([\s\S]*)/);
      let user: string;
      let message: string;

      if (userMessageMatch) {
        user = userMessageMatch[1].trim();
        message = userMessageMatch[2].trim();
      } else {
        user = "group_notification";
        message = messageText.trim();
      }

      const processedMessage: ChatMessage = {
        user,
        message,
        date,
        onlyDate: date.toDateString(),
        year: date.getFullYear(),
        monthNum: date.getMonth() + 1,
        month: date.toLocaleDateString("en-US", { month: "long" }),
        day: date.getDate(),
        dayName: date.toLocaleDateString("en-US", { weekday: "long" }),
        hour: date.getHours(),
        minute: date.getMinutes(),
        period: this.getPeriod(date.getHours()),
      };

      processedMessages.push(processedMessage);
    }

    return processedMessages;
  }

  private parseDate(dateStr: string): Date {
    // Handle different date formats
    const formats = [
      /(\d{1,2})\/(\d{1,2})\/(\d{4}),\s(\d{1,2}):(\d{2})/,
      /(\d{1,2})\/(\d{1,2})\/(\d{2}),\s(\d{1,2}):(\d{2})/,
    ];

    for (const format of formats) {
      const match = dateStr.match(format);
      if (match) {
        const [, day, month, year, hour, minute] = match;
        const fullYear =
          year.length === 2 ? 2000 + parseInt(year) : parseInt(year);
        return new Date(
          fullYear,
          parseInt(month) - 1,
          parseInt(day),
          parseInt(hour),
          parseInt(minute)
        );
      }
    }

    return new Date();
  }

  private getPeriod(hour: number): string {
    if (hour === 23) return "23-00";
    if (hour === 0) return "00-01";
    return `${hour.toString().padStart(2, "0")}-${(hour + 1)
      .toString()
      .padStart(2, "0")}`;
  }

  fetchStats(selectedUser: string, data: ChatMessage[]): ChatStats {
    const filteredData =
      selectedUser === "Overall"
        ? data
        : data.filter((msg) => msg.user === selectedUser);

    const numMessages = filteredData.length;

    const words = filteredData
      .flatMap((msg) => msg.message.split(/\s+/))
      .filter((word) => word.length > 0).length;

    const numMediaMessages = filteredData.filter((msg) =>
      msg.message.includes("<Media omitted>")
    ).length;

    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const numLinks = filteredData.reduce(
      (count, msg) => count + (msg.message.match(urlRegex)?.length || 0),
      0
    );

    return {
      numMessages,
      words,
      numMediaMessages,
      numLinks,
    };
  }

  monthlyTimeline(selectedUser: string, data: ChatMessage[]): TimelineData[] {
    const filteredData =
      selectedUser === "Overall"
        ? data
        : data.filter((msg) => msg.user === selectedUser);

    const grouped = filteredData.reduce((acc, msg) => {
      const key = `${msg.month}-${msg.year}`;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([time, message]) => ({ time, message }))
      .sort((a, b) => {
        const [monthA, yearA] = a.time.split("-");
        const [monthB, yearB] = b.time.split("-");
        const dateA = new Date(`${monthA} 1, ${yearA}`);
        const dateB = new Date(`${monthB} 1, ${yearB}`);
        return dateA.getTime() - dateB.getTime();
      });
  }

  dailyTimeline(selectedUser: string, data: ChatMessage[]): TimelineData[] {
    const filteredData =
      selectedUser === "Overall"
        ? data
        : data.filter((msg) => msg.user === selectedUser);

    const grouped = filteredData.reduce((acc, msg) => {
      const key = msg.onlyDate;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([time, message]) => ({ time, message }))
      .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
  }

  weekActivityMap(
    selectedUser: string,
    data: ChatMessage[]
  ): Record<string, number> {
    const filteredData =
      selectedUser === "Overall"
        ? data
        : data.filter((msg) => msg.user === selectedUser);

    return filteredData.reduce((acc, msg) => {
      acc[msg.dayName] = (acc[msg.dayName] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  monthActivityMap(
    selectedUser: string,
    data: ChatMessage[]
  ): Record<string, number> {
    const filteredData =
      selectedUser === "Overall"
        ? data
        : data.filter((msg) => msg.user === selectedUser);

    return filteredData.reduce((acc, msg) => {
      acc[msg.month] = (acc[msg.month] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  activityHeatmap(
    selectedUser: string,
    data: ChatMessage[]
  ): Record<string, Record<string, number>> {
    const filteredData =
      selectedUser === "Overall"
        ? data
        : data.filter((msg) => msg.user === selectedUser);

    const heatmap: Record<string, Record<string, number>> = {};

    filteredData.forEach((msg) => {
      if (!heatmap[msg.dayName]) {
        heatmap[msg.dayName] = {};
      }
      if (!heatmap[msg.dayName][msg.period]) {
        heatmap[msg.dayName][msg.period] = 0;
      }
      heatmap[msg.dayName][msg.period]++;
    });

    return heatmap;
  }

  mostBusyUsers(data: ChatMessage[]): {
    users: Record<string, number>;
    percentages: Record<string, number>;
  } {
    const userCounts = data
      .filter((msg) => msg.user !== "group_notification")
      .reduce((acc, msg) => {
        acc[msg.user] = (acc[msg.user] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    const total = Object.values(userCounts).reduce(
      (sum, count) => sum + count,
      0
    );
    const percentages = Object.entries(userCounts).reduce(
      (acc, [user, count]) => {
        acc[user] = Math.round((count / total) * 100 * 100) / 100;
        return acc;
      },
      {} as Record<string, number>
    );

    return { users: userCounts, percentages };
  }

  mostCommonWords(selectedUser: string, data: ChatMessage[]): WordFrequency[] {
    const filteredData =
      selectedUser === "Overall"
        ? data.filter((msg) => msg.user !== "group_notification")
        : data.filter((msg) => msg.user === selectedUser);

    const words = filteredData
      .filter((msg) => !msg.message.includes("<Media omitted>"))
      .flatMap((msg) => msg.message.toLowerCase().split(/\s+/))
      .filter((word) => word.length > 2 && !this.stopWords.has(word))
      .filter((word) => !/^\d+$/.test(word)); // Remove pure numbers

    const wordCounts = words.reduce((acc, word) => {
      acc[word] = (acc[word] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(wordCounts)
      .map(([word, count]) => ({ word, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);
  }

  emojiAnalysis(selectedUser: string, data: ChatMessage[]): EmojiData[] {
    const filteredData =
      selectedUser === "Overall"
        ? data
        : data.filter((msg) => msg.user === selectedUser);

    const emojiRegex =
      /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu;

    const emojis = filteredData.flatMap(
      (msg) => msg.message.match(emojiRegex) || []
    );

    const emojiCounts = emojis.reduce((acc, emoji) => {
      acc[emoji] = (acc[emoji] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(emojiCounts)
      .map(([emoji, count]) => ({ emoji, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  generateWordCloud(
    selectedUser: string,
    data: ChatMessage[]
  ): WordFrequency[] {
    return this.mostCommonWords(selectedUser, data);
  }
}
