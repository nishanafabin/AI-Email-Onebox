export class TextProcessor {
  /**
   * Strip HTML tags and extract plain text from email body
   */
  static stripHtml(html: string): string {
    if (!html) return '';
    
    // Remove HTML tags
    let text = html.replace(/<[^>]*>/g, '');
    
    // Decode HTML entities
    text = text
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
    
    // Clean up whitespace
    text = text
      .replace(/\s+/g, ' ')
      .trim();
    
    return text;
  }

  /**
   * Extract email addresses from string
   */
  static extractEmails(text: string): string[] {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    return text.match(emailRegex) || [];
  }

  /**
   * Clean and normalize subject line
   */
  static cleanSubject(subject: string): string {
    if (!subject) return '';
    
    // Remove common prefixes
    return subject
      .replace(/^(Re:|Fwd?:|FW:)\s*/i, '')
      .trim();
  }

  /**
   * Truncate text to specified length
   */
  static truncate(text: string, maxLength: number = 500): string {
    if (!text || text.length <= maxLength) return text;
    
    return text.substring(0, maxLength).trim() + '...';
  }
}