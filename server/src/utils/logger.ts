import winston from 'winston';

const { combine, timestamp, printf, colorize } = winston.format;

const logFormat = printf(({ level, message, timestamp: ts, ...meta }) => {
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  return `${ts} [${level}]: ${message}${metaStr}`;
});

const isDev = process.env.NODE_ENV !== 'production';

const transports: winston.transport[] = [
  new winston.transports.Console({
    format: isDev
      ? combine(colorize(), timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), logFormat)
      : combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), logFormat),
  }),
];

if (process.env.LOG_DIR) {
  const logDir = process.env.LOG_DIR;
  transports.push(
    new winston.transports.File({ filename: `${logDir}/combined.log` }),
    new winston.transports.File({ filename: `${logDir}/error.log`, level: 'error' })
  );
}

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (isDev ? 'debug' : 'info'),
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    logFormat
  ),
  defaultMeta: { service: 'pdf-rag' },
  transports,
});

export default logger;
