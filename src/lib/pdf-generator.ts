import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

export interface ReportData {
  user: string;
  stats: any;
  sentiment: any;
  topWords: any[];
  topEmojis: any[];
  busyUsers: any;
  generatedAt: string;
}

export class PDFReportGenerator {
  private doc: jsPDF;
  private currentY: number = 20;
  private pageHeight: number = 297; // A4 height in mm
  private margin: number = 20;

  constructor() {
    this.doc = new jsPDF();
  }

  private async captureChart(elementId: string): Promise<string | null> {
    try {
      const element = document.getElementById(elementId);
      if (!element) return null;

      const canvas = await html2canvas(element, {
        backgroundColor: "#ffffff",
        scale: 2,
        logging: false,
        useCORS: true,
      });

      return canvas.toDataURL("image/png");
    } catch (error) {
      console.warn(`Failed to capture chart ${elementId}:`, error);
      return null;
    }
  }

  async generateReport(data: ReportData): Promise<void> {
    // Try to capture charts before generating PDF
    const timelineChart = await this.captureChart("timeline-chart");
    const activityChart = await this.captureChart("activity-chart");

    // Header
    this.addHeader();

    // Basic Info
    this.addBasicInfo(data);

    // Charts section
    if (timelineChart || activityChart) {
      this.addSection("Visual Analytics");

      if (timelineChart) {
        this.addText("Message Timeline:");
        this.addImage(timelineChart, "Timeline Chart");
      }

      if (activityChart) {
        this.addText("Activity Pattern:");
        this.addImage(activityChart, "Activity Chart");
      }
    }

    // Statistics
    this.addStatistics(data.stats);

    // Sentiment Analysis
    if (data.sentiment) {
      this.addSentimentAnalysis(data.sentiment);
    }

    // Top Words
    if (data.topWords?.length > 0) {
      this.addTopWords(data.topWords);
    }

    // Top Emojis
    if (data.topEmojis?.length > 0) {
      this.addTopEmojis(data.topEmojis);
    }

    // Active Users (if available)
    if (data.busyUsers) {
      this.addActiveUsers(data.busyUsers);
    }

    // Footer
    this.addFooter(data.generatedAt);
  }

  private addSection(title: string): void {
    this.checkNewPage(30);
    this.doc.setFontSize(16);
    this.doc.setFont("helvetica", "bold");
    this.doc.setTextColor(59, 130, 246);
    this.doc.text(title, this.margin, this.currentY);
    this.currentY += 15;
  }

  private addText(text: string): void {
    this.checkNewPage();
    this.doc.setFontSize(10);
    this.doc.setFont("helvetica", "normal");
    this.doc.setTextColor(0, 0, 0);
    this.doc.text(text, this.margin, this.currentY);
    this.currentY += 10;
  }

  private addImage(imageData: string, title: string): void {
    this.checkNewPage(80);
    try {
      // Add image with proper sizing
      const imgWidth = 150;
      const imgHeight = 60;
      this.doc.addImage(
        imageData,
        "PNG",
        this.margin,
        this.currentY,
        imgWidth,
        imgHeight
      );
      this.currentY += imgHeight + 15;
    } catch (error) {
      console.warn(`Failed to add image ${title}:`, error);
      this.addText(`[Chart: ${title} - Failed to render]`);
    }
  }

  private addHeader(): void {
    // TalkTrack Logo area (simplified)
    this.doc.setFillColor(59, 130, 246); // Blue color
    this.doc.circle(35, 25, 8, "F");

    // Title
    this.doc.setFontSize(28);
    this.doc.setFont("helvetica", "bold");
    this.doc.setTextColor(59, 130, 246);
    this.doc.text("TalkTrack", 50, 25);

    this.doc.setFontSize(14);
    this.doc.setTextColor(100, 100, 100);
    this.doc.text("Advanced Chat Analytics Report", 50, 35);

    // Line separator
    this.doc.setDrawColor(200, 200, 200);
    this.doc.line(20, 45, 190, 45);

    this.currentY = 60;
  }

  private addBasicInfo(data: ReportData): void {
    this.checkNewPage();

    this.doc.setFontSize(16);
    this.doc.setFont("helvetica", "bold");
    this.doc.setTextColor(0, 0, 0);
    this.doc.text("Report Summary", this.margin, this.currentY);
    this.currentY += 15;

    this.doc.setFontSize(12);
    this.doc.setFont("helvetica", "normal");

    const info = [
      `User/Group: ${data.user}`,
      `Generated: ${new Date(data.generatedAt).toLocaleString()}`,
      `Report Type: Comprehensive Chat Analysis`,
    ];

    info.forEach((line) => {
      this.doc.text(line, this.margin, this.currentY);
      this.currentY += 8;
    });

    this.currentY += 10;
  }

  private addStatistics(stats: any): void {
    this.checkNewPage();

    this.addSectionHeader("Key Statistics");

    const statsData = [
      ["Total Messages", stats.numMessages?.toLocaleString() || "0"],
      ["Total Words", stats.words?.toLocaleString() || "0"],
      ["Media Messages", stats.numMediaMessages?.toLocaleString() || "0"],
      ["Links Shared", stats.numLinks?.toLocaleString() || "0"],
    ];

    // Create a simple table
    statsData.forEach(([label, value]) => {
      this.doc.setFont("helvetica", "normal");
      this.doc.text(label + ":", this.margin, this.currentY);
      this.doc.setFont("helvetica", "bold");
      this.doc.text(value, this.margin + 60, this.currentY);
      this.currentY += 8;
    });

    this.currentY += 10;
  }

  private addSentimentAnalysis(sentiment: any): void {
    this.checkNewPage();

    this.addSectionHeader("Sentiment Analysis");

    const total = sentiment.positive + sentiment.negative + sentiment.neutral;
    if (total === 0) return;

    const sentimentData = [
      [
        "Positive Messages",
        `${sentiment.positive} (${Math.round(
          (sentiment.positive / total) * 100
        )}%)`,
      ],
      [
        "Negative Messages",
        `${sentiment.negative} (${Math.round(
          (sentiment.negative / total) * 100
        )}%)`,
      ],
      [
        "Neutral Messages",
        `${sentiment.neutral} (${Math.round(
          (sentiment.neutral / total) * 100
        )}%)`,
      ],
    ];

    sentimentData.forEach(([label, value]) => {
      this.doc.setFont("helvetica", "normal");
      this.doc.text(label + ":", this.margin, this.currentY);
      this.doc.setFont("helvetica", "bold");
      this.doc.text(value, this.margin + 60, this.currentY);
      this.currentY += 8;
    });

    this.currentY += 10;
  }

  private addTopWords(words: any[]): void {
    this.checkNewPage();

    this.addSectionHeader("Most Used Words");

    words.slice(0, 10).forEach((word, index) => {
      this.doc.setFont("helvetica", "normal");
      this.doc.text(`${index + 1}. ${word.word}`, this.margin, this.currentY);
      this.doc.setFont("helvetica", "bold");
      this.doc.text(word.count.toString(), this.margin + 60, this.currentY);
      this.currentY += 6;
    });

    this.currentY += 10;
  }

  private addTopEmojis(emojis: any[]): void {
    this.checkNewPage();

    this.addSectionHeader("Most Used Emojis");

    emojis.slice(0, 10).forEach((emoji, index) => {
      this.doc.setFont("helvetica", "normal");
      this.doc.text(`${index + 1}. ${emoji.emoji}`, this.margin, this.currentY);
      this.doc.setFont("helvetica", "bold");
      this.doc.text(emoji.count.toString(), this.margin + 30, this.currentY);
      this.currentY += 6;
    });

    this.currentY += 10;
  }

  private addActiveUsers(busyUsers: any): void {
    this.checkNewPage();

    this.addSectionHeader("Most Active Users");

    const users = Object.entries(busyUsers.users)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 5);

    users.forEach(([user, count], index) => {
      const percentage = busyUsers.percentages?.[user] || 0;
      this.doc.setFont("helvetica", "normal");
      this.doc.text(`${index + 1}. ${user}`, this.margin, this.currentY);
      this.doc.setFont("helvetica", "bold");
      this.doc.text(
        `${count} (${percentage}%)`,
        this.margin + 80,
        this.currentY
      );
      this.currentY += 6;
    });

    this.currentY += 10;
  }

  private addSectionHeader(title: string): void {
    this.doc.setFontSize(14);
    this.doc.setFont("helvetica", "bold");
    this.doc.setTextColor(59, 130, 246);
    this.doc.text(title, this.margin, this.currentY);
    this.currentY += 12;
  }

  private addFooter(generatedAt: string): void {
    const pageCount = this.doc.getCurrentPageInfo().pageNumber;

    // Add page numbers and footer to all pages
    for (let i = 1; i <= pageCount; i++) {
      this.doc.setPage(i);

      // Footer line
      this.doc.setDrawColor(200, 200, 200);
      this.doc.line(
        this.margin,
        this.pageHeight - 25,
        190,
        this.pageHeight - 25
      );

      // Footer text
      this.doc.setFontSize(10);
      this.doc.setFont("helvetica", "normal");
      this.doc.setTextColor(100, 100, 100);
      this.doc.text(
        "Generated by TalkTrack",
        this.margin,
        this.pageHeight - 15
      );
      this.doc.text(`Page ${i} of ${pageCount}`, 150, this.pageHeight - 15);
      this.doc.text(
        new Date(generatedAt).toLocaleDateString(),
        this.margin,
        this.pageHeight - 8
      );
    }
  }

  private checkNewPage(minSpace: number = 30): void {
    if (this.currentY > this.pageHeight - minSpace) {
      this.doc.addPage();
      this.currentY = 20;
    }
  }

  save(filename: string): void {
    this.doc.save(filename);
  }
}

// WhatsApp Integration Utilities
export class WhatsAppIntegration {
  // Generate shareable message with key insights
  static generateShareableMessage(data: ReportData): string {
    const stats = data.stats;
    const sentiment = data.sentiment;

    let message = `📊 *TalkTrack Report - ${data.user}*\\n\\n`;
    message += `💬 Total Messages: ${
      stats.numMessages?.toLocaleString() || 0
    }\\n`;
    message += `📝 Total Words: ${stats.words?.toLocaleString() || 0}\\n`;

    if (sentiment) {
      const total = sentiment.positive + sentiment.negative + sentiment.neutral;
      if (total > 0) {
        message += `\\n😊 Positive: ${Math.round(
          (sentiment.positive / total) * 100
        )}%\\n`;
        message += `😐 Neutral: ${Math.round(
          (sentiment.neutral / total) * 100
        )}%\\n`;
        message += `😔 Negative: ${Math.round(
          (sentiment.negative / total) * 100
        )}%\\n`;
      }
    }

    if (data.topWords?.length > 0) {
      message += `\\n🔤 Top word: "${data.topWords[0].word}" (${data.topWords[0].count} times)\\n`;
    }

    if (data.topEmojis?.length > 0) {
      message += `😀 Most used emoji: ${data.topEmojis[0].emoji} (${data.topEmojis[0].count} times)\\n`;
    }

    message += `\\n🚀 Generated by TalkTrack\\n`;
    message += `⏰ ${new Date(data.generatedAt).toLocaleDateString()}`;

    return message;
  }

  // Open WhatsApp with pre-filled message
  static shareToWhatsApp(message: string, phoneNumber?: string): void {
    const encodedMessage = encodeURIComponent(message);
    const url = phoneNumber
      ? `https://wa.me/${phoneNumber}?text=${encodedMessage}`
      : `https://wa.me/?text=${encodedMessage}`;

    window.open(url, "_blank");
  }

  // Generate QR code for easy sharing (placeholder for future implementation)
  static generateQRCode(data: ReportData): string {
    // This would generate a QR code that contains a link to view the report
    // For now, return a placeholder URL
    return `https://talktrack.app/report/${btoa(JSON.stringify(data))}`;
  }
}
