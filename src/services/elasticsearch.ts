import { Client } from '@elastic/elasticsearch';
import { EmailDocument } from '../models/EmailDocument';

interface SearchParams {
  query?: string;
  accountId?: string;
  folder?: string;
  aiCategory?: string;
  from?: number;
  size?: number;
  dateFrom?: string;
  dateTo?: string;
}

export class ElasticsearchService {
  private client: Client;

  constructor() {
    this.client = new Client({
      node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200'
    });
  }

  async createIndex(indexName: string) {
    const exists = await this.client.indices.exists({ index: indexName });
    if (!exists) {
      await this.client.indices.create({
        index: indexName,
        body: {
          mappings: {
            properties: {
              id: { type: 'keyword' },
              accountId: { type: 'keyword' },
              folder: { type: 'keyword' },
              subject: { 
                type: 'text',
                analyzer: 'standard',
                fields: {
                  keyword: { type: 'keyword' }
                }
              },
              body: { 
                type: 'text',
                analyzer: 'standard'
              },
              from: { type: 'keyword' },
              to: { type: 'keyword' },
              date: { type: 'date' },
              aiCategory: { type: 'keyword' },
              indexedAt: { type: 'date' }
            }
          }
        }
      });
      console.log(`Created Elasticsearch index: ${indexName}`);
    }
  }

  async indexEmail(indexName: string, email: EmailDocument) {
    try {
      const response = await this.client.index({
        index: indexName,
        id: email.id,
        body: email
      });
      console.log(`Indexed email: ${email.subject}`);
      return response;
    } catch (error) {
      console.error('Failed to index email:', error);
      throw error;
    }
  }

  async searchEmails(indexName: string, params: SearchParams) {
    const { query, accountId, folder, aiCategory, from = 0, size = 20, dateFrom, dateTo } = params;
    
    const esQuery: any = {
      bool: {
        must: [],
        filter: []
      }
    };

    // Add text search if query provided
    if (query) {
      esQuery.bool.must.push({
        multi_match: {
          query,
          fields: ['subject^2', 'body', 'from'],
          type: 'best_fields',
          fuzziness: 'AUTO'
        }
      });
    } else {
      esQuery.bool.must.push({ match_all: {} });
    }

    // Add filters
    if (accountId) {
      esQuery.bool.filter.push({ term: { accountId } });
    }

    if (folder) {
      esQuery.bool.filter.push({ term: { folder } });
    }

    if (aiCategory) {
      esQuery.bool.filter.push({ term: { aiCategory } });
    }

    // Date range filter
    if (dateFrom || dateTo) {
      const dateRange: any = {};
      if (dateFrom) dateRange.gte = dateFrom;
      if (dateTo) dateRange.lte = dateTo;
      esQuery.bool.filter.push({ range: { date: dateRange } });
    }

    try {
      const response = await this.client.search({
        index: indexName,
        body: {
          query: esQuery,
          from,
          size,
          sort: [{ date: { order: 'desc' } }],
          highlight: {
            fields: {
              subject: {},
              body: { fragment_size: 150, number_of_fragments: 3 }
            }
          }
        }
      });

      const total = typeof response.hits.total === 'number' ? response.hits.total : response.hits.total?.value || 0;
      
      return {
        total,
        emails: response.hits.hits.map((hit: any) => ({
          ...hit._source,
          _score: hit._score,
          highlight: hit.highlight
        }))
      };
    } catch (error) {
      console.error('Search failed:', error);
      throw error;
    }
  }

  async getEmailById(indexName: string, emailId: string) {
    try {
      const response = await this.client.get({
        index: indexName,
        id: emailId
      });
      return response._source;
    } catch (error) {
      console.error('Failed to get email by ID:', error);
      return null;
    }
  }

  async deleteEmail(indexName: string, emailId: string) {
    try {
      await this.client.delete({
        index: indexName,
        id: emailId
      });
      console.log(`Deleted email: ${emailId}`);
    } catch (error) {
      console.error('Failed to delete email:', error);
      throw error;
    }
  }

  async updateEmailCategory(indexName: string, emailId: string, category: string) {
    try {
      await this.client.update({
        index: indexName,
        id: emailId,
        body: {
          doc: {
            aiCategory: category
          }
        }
      });
      console.log(`Updated email ${emailId} category to: ${category}`);
    } catch (error) {
      console.error('Failed to update email category:', error);
      throw error;
    }
  }

  async getStats(indexName: string) {
    try {
      const response = await this.client.count({ index: indexName });
      return { totalEmails: response.count };
    } catch (error) {
      console.error('Failed to get stats:', error);
      return { totalEmails: 0 };
    }
  }
}