CREATE TABLE IF NOT EXISTS usuarios (
  id CHAR(36) NOT NULL,
  username VARCHAR(40) NOT NULL,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL,
  telefone VARCHAR(30) NULL,
  passwordHash VARCHAR(255) NOT NULL,
  googleId VARCHAR(255) NULL,
  emailVerificado TINYINT(1) NOT NULL DEFAULT 0,
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  timezone VARCHAR(60) NOT NULL DEFAULT 'America/Sao_Paulo',
  ultimoAcessoEm DATETIME NULL,
  criadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY UQ_usuarios_username (username),
  UNIQUE KEY UQ_usuarios_email (email),
  UNIQUE KEY UQ_usuarios_google_id (googleId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS compromissos (
  id CHAR(36) NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  descricao TEXT NULL,
  inicio DATETIME NOT NULL,
  fim DATETIME NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'agendado',
  localizacao VARCHAR(180) NULL,
  lembreteMinutos SMALLINT NULL,
  usuarioId CHAR(36) NOT NULL,
  criadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY IDX_compromissos_usuario_inicio (usuarioId, inicio),
  CONSTRAINT FK_compromissos_usuario FOREIGN KEY (usuarioId) REFERENCES usuarios (id) ON DELETE CASCADE,
  CONSTRAINT CHK_compromissos_periodo CHECK (fim > inicio),
  CONSTRAINT CHK_compromissos_status CHECK (status IN ('agendado', 'concluido', 'cancelado')),
  CONSTRAINT CHK_compromissos_lembrete CHECK (lembreteMinutos IS NULL OR lembreteMinutos BETWEEN 0 AND 40320)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS recorrencias_contas (
  id CHAR(36) NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  descricao TEXT NULL,
  valor DECIMAL(12,2) NOT NULL,
  categoria VARCHAR(60) NULL,
  tipo VARCHAR(20) NOT NULL,
  diaVencimento SMALLINT NOT NULL,
  proximoVencimento DATE NOT NULL,
  terminaEm DATE NULL,
  ativa TINYINT(1) NOT NULL DEFAULT 1,
  usuarioId CHAR(36) NOT NULL,
  criadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY IDX_recorrencias_contas_ativas (ativa, proximoVencimento),
  CONSTRAINT FK_recorrencias_contas_usuario FOREIGN KEY (usuarioId) REFERENCES usuarios (id) ON DELETE CASCADE,
  CONSTRAINT CHK_recorrencias_contas_valor CHECK (valor > 0),
  CONSTRAINT CHK_recorrencias_contas_dia CHECK (diaVencimento BETWEEN 1 AND 31),
  CONSTRAINT CHK_recorrencias_contas_tipo CHECK (tipo IN ('conta', 'divida'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contas (
  id CHAR(36) NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  descricao TEXT NULL,
  valor DECIMAL(12,2) NOT NULL,
  valorPago DECIMAL(12,2) NOT NULL DEFAULT 0,
  vencimento DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pendente',
  tipo VARCHAR(20) NOT NULL DEFAULT 'conta',
  categoria VARCHAR(60) NULL,
  pagoEm DATETIME NULL,
  recorrenciaId CHAR(36) NULL,
  usuarioId CHAR(36) NOT NULL,
  criadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY IDX_contas_usuario_vencimento (usuarioId, vencimento),
  UNIQUE KEY UQ_contas_recorrencia_vencimento (recorrenciaId, vencimento),
  CONSTRAINT FK_contas_usuario FOREIGN KEY (usuarioId) REFERENCES usuarios (id) ON DELETE CASCADE,
  CONSTRAINT FK_contas_recorrencia FOREIGN KEY (recorrenciaId) REFERENCES recorrencias_contas (id) ON DELETE SET NULL,
  CONSTRAINT CHK_contas_valor CHECK (valor > 0),
  CONSTRAINT CHK_contas_valor_pago CHECK (valorPago >= 0 AND valorPago <= valor),
  CONSTRAINT CHK_contas_status CHECK (status IN ('pendente', 'paga', 'cancelada')),
  CONSTRAINT CHK_contas_tipo CHECK (tipo IN ('conta', 'divida')),
  CONSTRAINT CHK_contas_pago_total CHECK (status <> 'paga' OR valorPago = valor)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pagamentos_contas (
  id CHAR(36) NOT NULL,
  valor DECIMAL(12,2) NOT NULL,
  pagoEm DATETIME NOT NULL,
  metodo VARCHAR(30) NULL,
  observacao TEXT NULL,
  contaId CHAR(36) NOT NULL,
  criadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY IDX_pagamentos_contas_conta_data (contaId, pagoEm),
  CONSTRAINT FK_pagamentos_contas_conta FOREIGN KEY (contaId) REFERENCES contas (id) ON DELETE CASCADE,
  CONSTRAINT CHK_pagamentos_contas_valor CHECK (valor > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lancamentos (
  id CHAR(36) NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  descricao TEXT NULL,
  valor DECIMAL(12,2) NOT NULL,
  data DATE NOT NULL,
  tipo VARCHAR(20) NOT NULL,
  categoria VARCHAR(60) NULL,
  usuarioId CHAR(36) NOT NULL,
  criadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY IDX_lancamentos_usuario_data_tipo (usuarioId, data, tipo),
  CONSTRAINT FK_lancamentos_usuario FOREIGN KEY (usuarioId) REFERENCES usuarios (id) ON DELETE CASCADE,
  CONSTRAINT CHK_lancamentos_valor CHECK (valor > 0),
  CONSTRAINT CHK_lancamentos_tipo CHECK (tipo IN ('despesa', 'receita'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS metas_mensais (
  id CHAR(36) NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  valorAlvo DECIMAL(12,2) NOT NULL,
  ano SMALLINT NOT NULL,
  mes SMALLINT NOT NULL,
  tipo VARCHAR(20) NOT NULL,
  usuarioId CHAR(36) NOT NULL,
  criadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY IDX_metas_usuario_periodo (usuarioId, ano, mes),
  CONSTRAINT FK_metas_usuario FOREIGN KEY (usuarioId) REFERENCES usuarios (id) ON DELETE CASCADE,
  CONSTRAINT CHK_metas_mes CHECK (mes BETWEEN 1 AND 12),
  CONSTRAINT CHK_metas_ano CHECK (ano BETWEEN 2000 AND 9999),
  CONSTRAINT CHK_metas_tipo CHECK (tipo IN ('limite_gastos', 'economia')),
  CONSTRAINT CHK_metas_valor CHECK (valorAlvo > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
