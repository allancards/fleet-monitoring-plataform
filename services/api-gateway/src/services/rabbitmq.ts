import amqp, { Channel, Connection, ChannelModel } from 'amqplib';
import { env } from '../config/env.js';

class RabbitMQService {
  private connection: ChannelModel | null = null;
  private channel: Channel | null = null;

  public static readonly EXCHANGE = 'fleet.events';
  public static readonly ROUTING_KEY_TELEMETRY = 'telemetry.raw';
  public static readonly QUEUE_TELEMETRY = 'telemetry.raw.queue';

  async connect(): Promise<void> {
    try {
      const conn = await amqp.connect(env.RABBITMQ_URL);
      const ch = await conn.createChannel();

      // Exchange Topic para roteamento extensível
      await ch.assertExchange(RabbitMQService.EXCHANGE, 'topic', {
        durable: true
      });

      // Garantir fila persistente de entrada
      await ch.assertQueue(RabbitMQService.QUEUE_TELEMETRY, {
        durable: true
      });

      // Bind da fila na exchange
      await ch.bindQueue(
        RabbitMQService.QUEUE_TELEMETRY,
        RabbitMQService.EXCHANGE,
        RabbitMQService.ROUTING_KEY_TELEMETRY
      );

      this.connection = conn;
      this.channel = ch;
      

      console.log('✅ Conectado ao RabbitMQ e canais configurados!');
    } catch (error) {
      console.error('❌ Erro ao conectar no RabbitMQ:', error);
      throw error;
    }
  }

  async publishTelemetry(payload: object): Promise<boolean> {
    if (!this.channel) {
      throw new Error('Canal RabbitMQ não inicializado.');
    }

    return this.channel.publish(
      RabbitMQService.EXCHANGE,
      RabbitMQService.ROUTING_KEY_TELEMETRY,
      Buffer.from(JSON.stringify(payload)),
      {
        persistent: true,
        contentType: 'application/json',
        timestamp: Date.now()
      }
    );
  }

  async close(): Promise<void> {
    await this.channel?.close();
    await this.connection?.close();
  }
}

export const rabbitMQService = new RabbitMQService();