# Clean Architecture et Domain-Driven Design (DDD) - Guide Complet 2025

## Table des Matières

1. [Clean Architecture Moderne](#clean-architecture-moderne)
2. [Domain-Driven Design Avancé](#domain-driven-design-avancé)
3. [Patterns Spécifiques 2025](#patterns-spécifiques-2025)
4. [Outils et Frameworks Modernes](#outils-et-frameworks-modernes)
5. [Exemples Concrets](#exemples-concrets)
6. [Testing Strategy](#testing-strategy)
7. [Métriques et Performance](#métriques-et-performance)

## Clean Architecture Moderne

### Adaptation pour TypeScript et Node.js/NestJS

La Clean Architecture en 2025 s'adapte parfaitement aux technologies modernes TypeScript et NestJS, offrant une base solide pour des applications maintenables et scalables.

#### Structure de Projet Recommandée

```
src/
├── application/          # Services applicatifs, DTOs, CQRS commands/queries
│   ├── commands/
│   ├── queries/
│   ├── handlers/
│   └── services/
├── core/                 # Entités domaine, value objects, interfaces
│   ├── entities/
│   ├── value-objects/
│   ├── interfaces/
│   └── aggregates/
├── infrastructure/       # Services externes, ORM, implémentations
│   ├── repositories/
│   ├── external-services/
│   └── database/
├── presentation/         # Controllers, modules, endpoints API
│   ├── controllers/
│   ├── modules/
│   └── middlewares/
└── shared/              # Utilitaires partagés, constantes, décorateurs
    ├── decorators/
    ├── constants/
    └── utils/
```

### Patterns d'Implémentation avec Dependency Injection

#### Injection de Dépendances avec NestJS

```typescript
// Core Domain Interface
export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  save(user: User): Promise<void>;
}

// Infrastructure Implementation
@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>
  ) {}

  async findById(id: string): Promise<User | null> {
    const userEntity = await this.userRepository.findOne({ where: { id } });
    return userEntity ? UserMapper.toDomain(userEntity) : null;
  }

  async save(user: User): Promise<void> {
    const userEntity = UserMapper.toEntity(user);
    await this.userRepository.save(userEntity);
  }
}

// Application Service
@Injectable()
export class UserService {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository
  ) {}

  async getUserById(id: string): Promise<User | null> {
    return this.userRepository.findById(id);
  }
}

// Module Configuration
@Module({
  providers: [
    {
      provide: 'USER_REPOSITORY',
      useClass: TypeOrmUserRepository,
    },
    UserService,
  ],
  exports: [UserService],
})
export class UserModule {}
```

### Testing Strategy pour Clean Architecture

#### Architecture des Tests

```typescript
// Domain Entity Test
describe('User Entity', () => {
  it('should create a valid user', () => {
    const email = Email.create('user@example.com');
    const user = User.create({
      email: email.getValue(),
      name: 'John Doe'
    });

    expect(user.isSuccess).toBe(true);
    expect(user.getValue().getEmail().value).toBe('user@example.com');
  });

  it('should fail with invalid email', () => {
    const result = User.create({
      email: 'invalid-email',
      name: 'John Doe'
    });

    expect(result.isFailure).toBe(true);
  });
});

// Application Service Test
describe('UserService', () => {
  let userService: UserService;
  let mockUserRepository: jest.Mocked<IUserRepository>;

  beforeEach(() => {
    mockUserRepository = {
      findById: jest.fn(),
      save: jest.fn(),
    };
    userService = new UserService(mockUserRepository);
  });

  it('should return user when found', async () => {
    const user = User.create({ email: 'user@example.com', name: 'John' }).getValue();
    mockUserRepository.findById.mockResolvedValue(user);

    const result = await userService.getUserById('123');

    expect(result).toBe(user);
    expect(mockUserRepository.findById).toHaveBeenCalledWith('123');
  });
});
```

## Domain-Driven Design Avancé

### Tactical Patterns (Entities, Value Objects, Aggregates, Repositories)

#### Entities

```typescript
import { v4 as uuidv4 } from 'uuid';

export abstract class Entity<T> {
  protected readonly _id: string;
  protected props: T;

  constructor(props: T, id?: string) {
    this._id = id || uuidv4();
    this.props = props;
  }

  public equals(object?: Entity<T>): boolean {
    if (!object) return false;
    if (this === object) return true;
    return this._id === object._id;
  }

  get id(): string {
    return this._id;
  }
}

// Exemple d'entité User
interface UserProps {
  email: Email;
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class User extends Entity<UserProps> {
  private constructor(props: UserProps, id?: string) {
    super(props, id);
  }

  static create(props: UserProps, id?: string): Result<User> {
    if (!props.email || !props.name) {
      return Result.fail<User>('User props are required');
    }

    const user = new User({
      ...props,
      createdAt: props.createdAt || new Date(),
      updatedAt: props.updatedAt || new Date(),
    }, id);

    return Result.ok<User>(user);
  }

  get email(): Email {
    return this.props.email;
  }

  get name(): string {
    return this.props.name;
  }

  public updateName(name: string): void {
    this.props.name = name;
    this.props.updatedAt = new Date();
  }
}
```

#### Value Objects

```typescript
export abstract class ValueObject<T> {
  protected props: T;

  constructor(props: T) {
    this.props = Object.freeze(props);
  }

  public equals(vo?: ValueObject<T>): boolean {
    if (!vo) return false;
    return JSON.stringify(this.props) === JSON.stringify(vo.props);
  }
}

// Exemple d'Email Value Object
interface EmailProps {
  value: string;
}

export class Email extends ValueObject<EmailProps> {
  private constructor(props: EmailProps) {
    super(props);
  }

  static create(email: string): Result<Email> {
    if (!this.isValidEmail(email)) {
      return Result.fail<Email>('Email format is invalid');
    }

    return Result.ok<Email>(new Email({ value: email }));
  }

  private static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  get value(): string {
    return this.props.value;
  }
}

// Money Value Object
interface MoneyProps {
  amount: number;
  currency: string;
}

export class Money extends ValueObject<MoneyProps> {
  private constructor(props: MoneyProps) {
    super(props);
  }

  static create(amount: number, currency: string): Result<Money> {
    if (amount < 0) {
      return Result.fail<Money>('Amount cannot be negative');
    }

    if (!currency || currency.length !== 3) {
      return Result.fail<Money>('Currency must be a 3-letter code');
    }

    return Result.ok<Money>(new Money({ amount, currency }));
  }

  get amount(): number {
    return this.props.amount;
  }

  get currency(): string {
    return this.props.currency;
  }

  add(money: Money): Result<Money> {
    if (this.currency !== money.currency) {
      return Result.fail<Money>('Cannot add different currencies');
    }

    return Money.create(this.amount + money.amount, this.currency);
  }
}
```

#### Aggregates

```typescript
// Order Aggregate Root
interface OrderProps {
  customerId: string;
  items: OrderItem[];
  status: OrderStatus;
  totalAmount: Money;
  createdAt?: Date;
}

export class Order extends AggregateRoot<OrderProps> {
  private constructor(props: OrderProps, id?: string) {
    super(props, id);
  }

  static create(customerId: string, items: OrderItem[]): Result<Order> {
    if (!customerId || items.length === 0) {
      return Result.fail<Order>('Order must have customer and items');
    }

    const totalAmount = this.calculateTotal(items);
    if (totalAmount.isFailure) {
      return Result.fail<Order>(totalAmount.error);
    }

    const order = new Order({
      customerId,
      items,
      status: OrderStatus.PENDING,
      totalAmount: totalAmount.getValue(),
      createdAt: new Date(),
    });

    // Domain Event
    order.addDomainEvent(new OrderCreatedEvent(order.id, customerId));

    return Result.ok<Order>(order);
  }

  private static calculateTotal(items: OrderItem[]): Result<Money> {
    let total = Money.create(0, 'EUR').getValue();

    for (const item of items) {
      const addResult = total.add(item.getTotal());
      if (addResult.isFailure) {
        return Result.fail<Money>(addResult.error);
      }
      total = addResult.getValue();
    }

    return Result.ok<Money>(total);
  }

  public confirm(): Result<void> {
    if (this.props.status !== OrderStatus.PENDING) {
      return Result.fail<void>('Only pending orders can be confirmed');
    }

    this.props.status = OrderStatus.CONFIRMED;
    this.addDomainEvent(new OrderConfirmedEvent(this.id));

    return Result.ok<void>();
  }

  get customerId(): string {
    return this.props.customerId;
  }

  get items(): OrderItem[] {
    return this.props.items;
  }

  get status(): OrderStatus {
    return this.props.status;
  }

  get totalAmount(): Money {
    return this.props.totalAmount;
  }
}

// Order Item Entity
interface OrderItemProps {
  productId: string;
  quantity: number;
  unitPrice: Money;
}

export class OrderItem extends Entity<OrderItemProps> {
  constructor(props: OrderItemProps, id?: string) {
    super(props, id);
  }

  static create(productId: string, quantity: number, unitPrice: Money): Result<OrderItem> {
    if (quantity <= 0) {
      return Result.fail<OrderItem>('Quantity must be positive');
    }

    return Result.ok<OrderItem>(new OrderItem({
      productId,
      quantity,
      unitPrice,
    }));
  }

  getTotal(): Money {
    return Money.create(
      this.props.unitPrice.amount * this.props.quantity,
      this.props.unitPrice.currency
    ).getValue();
  }

  get productId(): string {
    return this.props.productId;
  }

  get quantity(): number {
    return this.props.quantity;
  }

  get unitPrice(): Money {
    return this.props.unitPrice;
  }
}
```

### Strategic Patterns (Bounded Context, Context Mapping)

#### Bounded Context Implementation

```typescript
// E-commerce Bounded Contexts

// 1. User Management Context
@Module({
  providers: [UserService, UserRepository],
  exports: [UserService],
})
export class UserManagementModule {}

// 2. Product Catalog Context
@Module({
  providers: [ProductService, ProductRepository],
  exports: [ProductService],
})
export class ProductCatalogModule {}

// 3. Order Management Context
@Module({
  providers: [OrderService, OrderRepository],
  exports: [OrderService],
})
export class OrderManagementModule {}

// 4. Payment Context
@Module({
  providers: [PaymentService, PaymentRepository],
  exports: [PaymentService],
})
export class PaymentModule {}
```

#### Context Mapping - Anti-Corruption Layer

```typescript
// Anti-Corruption Layer pour intégration avec système externe
@Injectable()
export class ExternalPaymentServiceAdapter {
  constructor(
    private readonly externalPaymentService: ExternalPaymentService
  ) {}

  async processPayment(payment: Payment): Promise<Result<PaymentResult>> {
    try {
      // Conversion du domaine interne vers API externe
      const externalRequest = this.mapToExternalRequest(payment);
      
      const externalResponse = await this.externalPaymentService.charge(externalRequest);
      
      // Conversion de la réponse externe vers domaine interne
      const paymentResult = this.mapToInternalResult(externalResponse);
      
      return Result.ok(paymentResult);
    } catch (error) {
      return Result.fail(`Payment processing failed: ${error.message}`);
    }
  }

  private mapToExternalRequest(payment: Payment): ExternalPaymentRequest {
    return {
      amount_in_cents: payment.amount.amount * 100,
      currency_code: payment.amount.currency,
      payment_method_id: payment.paymentMethodId,
      customer_id: payment.customerId,
    };
  }

  private mapToInternalResult(response: ExternalPaymentResponse): PaymentResult {
    return PaymentResult.create({
      transactionId: response.transaction_id,
      status: this.mapStatus(response.status),
      processedAt: new Date(response.processed_at),
    }).getValue();
  }

  private mapStatus(externalStatus: string): PaymentStatus {
    const statusMap = {
      'succeeded': PaymentStatus.SUCCESS,
      'failed': PaymentStatus.FAILED,
      'pending': PaymentStatus.PENDING,
    };
    return statusMap[externalStatus] || PaymentStatus.FAILED;
  }
}
```

## Patterns Spécifiques 2025

### CQRS avec TypeScript et Node.js

#### Command Side

```typescript
// Commands
export class CreateOrderCommand {
  constructor(
    public readonly customerId: string,
    public readonly items: CreateOrderItemDto[],
  ) {}
}

// Command Handler
@CommandHandler(CreateOrderCommand)
export class CreateOrderHandler implements ICommandHandler<CreateOrderCommand> {
  constructor(
    @Inject('ORDER_REPOSITORY')
    private readonly orderRepository: IOrderRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CreateOrderCommand): Promise<Result<string>> {
    // Créer les OrderItems
    const orderItemsResult = this.createOrderItems(command.items);
    if (orderItemsResult.isFailure) {
      return Result.fail(orderItemsResult.error);
    }

    // Créer l'ordre
    const orderResult = Order.create(command.customerId, orderItemsResult.getValue());
    if (orderResult.isFailure) {
      return Result.fail(orderResult.error);
    }

    const order = orderResult.getValue();

    // Sauvegarder
    await this.orderRepository.save(order);

    // Publier les événements
    order.domainEvents.forEach(event => this.eventBus.publish(event));
    order.clearEvents();

    return Result.ok(order.id);
  }

  private createOrderItems(dtos: CreateOrderItemDto[]): Result<OrderItem[]> {
    const items: OrderItem[] = [];

    for (const dto of dtos) {
      const priceResult = Money.create(dto.unitPrice, dto.currency);
      if (priceResult.isFailure) {
        return Result.fail(priceResult.error);
      }

      const itemResult = OrderItem.create(dto.productId, dto.quantity, priceResult.getValue());
      if (itemResult.isFailure) {
        return Result.fail(itemResult.error);
      }

      items.push(itemResult.getValue());
    }

    return Result.ok(items);
  }
}
```

#### Query Side

```typescript
// Query Models (Read Models)
export class OrderReadModel {
  id: string;
  customerId: string;
  customerName: string;
  totalAmount: number;
  currency: string;
  status: string;
  itemCount: number;
  createdAt: Date;
}

// Queries
export class GetOrderByIdQuery {
  constructor(public readonly orderId: string) {}
}

export class GetOrdersByCustomerQuery {
  constructor(
    public readonly customerId: string,
    public readonly page: number = 1,
    public readonly limit: number = 10,
  ) {}
}

// Query Handlers
@QueryHandler(GetOrderByIdQuery)
export class GetOrderByIdHandler implements IQueryHandler<GetOrderByIdQuery> {
  constructor(
    @Inject('ORDER_READ_REPOSITORY')
    private readonly orderReadRepository: IOrderReadRepository,
  ) {}

  async execute(query: GetOrderByIdQuery): Promise<OrderReadModel | null> {
    return this.orderReadRepository.findById(query.orderId);
  }
}

@QueryHandler(GetOrdersByCustomerQuery)
export class GetOrdersByCustomerHandler implements IQueryHandler<GetOrdersByCustomerQuery> {
  constructor(
    @Inject('ORDER_READ_REPOSITORY')
    private readonly orderReadRepository: IOrderReadRepository,
  ) {}

  async execute(query: GetOrdersByCustomerQuery): Promise<PaginatedResult<OrderReadModel>> {
    return this.orderReadRepository.findByCustomerId(
      query.customerId,
      query.page,
      query.limit,
    );
  }
}
```

### Event Sourcing Patterns Modernes

#### Event Store Implementation

```typescript
// Domain Events
export abstract class DomainEvent {
  public readonly eventId: string;
  public readonly aggregateId: string;
  public readonly occurredOn: Date;
  public readonly eventVersion: number;

  constructor(aggregateId: string, eventVersion: number) {
    this.eventId = uuidv4();
    this.aggregateId = aggregateId;
    this.occurredOn = new Date();
    this.eventVersion = eventVersion;
  }
}

export class OrderCreatedEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    eventVersion: number,
    public readonly customerId: string,
    public readonly items: OrderItemDto[],
    public readonly totalAmount: number,
    public readonly currency: string,
  ) {
    super(aggregateId, eventVersion);
  }
}

// Event Store
export interface IEventStore {
  saveEvents(aggregateId: string, events: DomainEvent[], expectedVersion: number): Promise<void>;
  getEventsForAggregate(aggregateId: string): Promise<DomainEvent[]>;
}

@Injectable()
export class PostgreSQLEventStore implements IEventStore {
  constructor(
    @InjectRepository(EventStoreEntity)
    private readonly eventRepository: Repository<EventStoreEntity>,
  ) {}

  async saveEvents(
    aggregateId: string,
    events: DomainEvent[],
    expectedVersion: number,
  ): Promise<void> {
    const eventEntities = events.map((event, index) => ({
      eventId: event.eventId,
      aggregateId: event.aggregateId,
      eventType: event.constructor.name,
      eventData: JSON.stringify(event),
      eventVersion: expectedVersion + index + 1,
      occurredOn: event.occurredOn,
    }));

    try {
      await this.eventRepository.save(eventEntities);
    } catch (error) {
      if (error.code === '23505') { // Duplicate key violation
        throw new Error('Concurrency conflict detected');
      }
      throw error;
    }
  }

  async getEventsForAggregate(aggregateId: string): Promise<DomainEvent[]> {
    const eventEntities = await this.eventRepository.find({
      where: { aggregateId },
      order: { eventVersion: 'ASC' },
    });

    return eventEntities.map(entity => 
      this.deserializeEvent(entity.eventType, entity.eventData)
    );
  }

  private deserializeEvent(eventType: string, eventData: string): DomainEvent {
    const data = JSON.parse(eventData);
    
    // Factory pattern pour créer les événements
    switch (eventType) {
      case 'OrderCreatedEvent':
        return new OrderCreatedEvent(
          data.aggregateId,
          data.eventVersion,
          data.customerId,
          data.items,
          data.totalAmount,
          data.currency,
        );
      // Autres événements...
      default:
        throw new Error(`Unknown event type: ${eventType}`);
    }
  }
}
```

#### Aggregate Repository avec Event Sourcing

```typescript
@Injectable()
export class EventSourcedOrderRepository implements IOrderRepository {
  constructor(
    private readonly eventStore: IEventStore,
    private readonly eventBus: EventBus,
  ) {}

  async findById(id: string): Promise<Order | null> {
    const events = await this.eventStore.getEventsForAggregate(id);
    if (events.length === 0) {
      return null;
    }

    return Order.fromHistory(events);
  }

  async save(order: Order): Promise<void> {
    const events = order.getUncommittedEvents();
    if (events.length === 0) {
      return;
    }

    await this.eventStore.saveEvents(order.id, events, order.version);

    // Publier les événements pour les projections
    events.forEach(event => this.eventBus.publish(event));

    order.markEventsAsCommitted();
  }
}

// Extension de l'Aggregate Root pour Event Sourcing
export abstract class EventSourcedAggregateRoot<T> extends AggregateRoot<T> {
  private _version: number = 0;
  private _uncommittedEvents: DomainEvent[] = [];

  protected addEvent(event: DomainEvent): void {
    this._uncommittedEvents.push(event);
    this.apply(event);
    this._version++;
  }

  protected abstract apply(event: DomainEvent): void;

  static fromHistory<T extends EventSourcedAggregateRoot<any>>(
    events: DomainEvent[]
  ): T {
    const aggregate = new (this as any)();
    events.forEach(event => {
      aggregate.apply(event);
      aggregate._version++;
    });
    return aggregate;
  }

  getUncommittedEvents(): DomainEvent[] {
    return [...this._uncommittedEvents];
  }

  markEventsAsCommitted(): void {
    this._uncommittedEvents = [];
  }

  get version(): number {
    return this._version;
  }
}
```

### Saga Pattern pour Transactions Distribuées

```typescript
// Saga pour traitement de commande
export class OrderProcessingSaga {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly inventoryService: InventoryService,
    private readonly orderService: OrderService,
    private readonly emailService: EmailService,
  ) {}

  @Saga()
  orderCreated = (events$: Observable<any>) => {
    return events$.pipe(
      ofType(OrderCreatedEvent),
      map(event => new ReserveInventoryCommand(event.aggregateId, event.items)),
    );
  };

  @Saga()
  inventoryReserved = (events$: Observable<any>) => {
    return events$.pipe(
      ofType(InventoryReservedEvent),
      map(event => new ProcessPaymentCommand(event.orderId, event.amount)),
    );
  };

  @Saga()
  paymentProcessed = (events$: Observable<any>) => {
    return events$.pipe(
      ofType(PaymentProcessedEvent),
      mergeMap(async event => {
        if (event.success) {
          return [
            new ConfirmOrderCommand(event.orderId),
            new SendOrderConfirmationEmailCommand(event.orderId),
          ];
        } else {
          return [
            new ReleaseInventoryCommand(event.orderId),
            new CancelOrderCommand(event.orderId),
          ];
        }
      }),
    );
  };

  @Saga()
  inventoryReservationFailed = (events$: Observable<any>) => {
    return events$.pipe(
      ofType(InventoryReservationFailedEvent),
      map(event => new CancelOrderCommand(event.orderId)),
    );
  };
}
```

### Hexagonal Architecture avec NestJS

```typescript
// Port (Interface)
export interface IEmailService {
  sendEmail(to: string, subject: string, body: string): Promise<void>;
}

// Adapter (Implementation)
@Injectable()
export class SendGridEmailService implements IEmailService {
  constructor(private readonly sendGridClient: SendGridClient) {}

  async sendEmail(to: string, subject: string, body: string): Promise<void> {
    await this.sendGridClient.send({
      to,
      from: 'noreply@example.com',
      subject,
      html: body,
    });
  }
}

// Configuration du module avec ports et adapters
@Module({
  providers: [
    {
      provide: 'EMAIL_SERVICE',
      useClass: SendGridEmailService,
    },
    UserService,
  ],
})
export class UserModule {}

// Utilisation dans le service de domaine
@Injectable()
export class UserService {
  constructor(
    @Inject('EMAIL_SERVICE')
    private readonly emailService: IEmailService,
  ) {}

  async registerUser(email: string, name: string): Promise<Result<User>> {
    const userResult = User.create({ email, name });
    if (userResult.isFailure) {
      return userResult;
    }

    const user = userResult.getValue();
    await this.userRepository.save(user);

    // Envoi d'email via le port
    await this.emailService.sendEmail(
      email,
      'Welcome!',
      `Hello ${name}, welcome to our platform!`
    );

    return Result.ok(user);
  }
}
```

## Outils et Frameworks Modernes

### NestJS Modules et DDD

```typescript
// Module de domaine User Management
@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity]),
    CqrsModule,
  ],
  providers: [
    // Commands
    CreateUserHandler,
    UpdateUserHandler,
    DeleteUserHandler,
    
    // Queries
    GetUserByIdHandler,
    GetUsersHandler,
    
    // Services
    UserService,
    
    // Repositories
    {
      provide: 'USER_REPOSITORY',
      useClass: TypeOrmUserRepository,
    },
    
    // Event Handlers
    UserCreatedEventHandler,
    UserUpdatedEventHandler,
  ],
  controllers: [UserController],
  exports: [UserService, 'USER_REPOSITORY'],
})
export class UserModule {}

// Configuration principale
@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [UserEntity, OrderEntity],
      synchronize: false,
    }),
    CqrsModule,
    
    // Bounded Contexts
    UserModule,
    OrderModule,
    ProductModule,
    PaymentModule,
  ],
})
export class AppModule {}
```

### MongoDB/PostgreSQL avec DDD Patterns

#### Repository Pattern avec TypeORM (PostgreSQL)

```typescript
@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
  ) {}

  async findById(id: string): Promise<User | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? UserMapper.toDomain(entity) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const entity = await this.repository.findOne({ where: { email } });
    return entity ? UserMapper.toDomain(entity) : null;
  }

  async save(user: User): Promise<void> {
    const entity = UserMapper.toEntity(user);
    await this.repository.save(entity);
  }
}
```

#### Repository Pattern avec Mongoose (MongoDB)

```typescript
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'orders' })
export class OrderDocument extends Document {
  @Prop({ required: true })
  customerId: string;

  @Prop([{
    productId: String,
    quantity: Number,
    unitPrice: {
      amount: Number,
      currency: String,
    },
  }])
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice: {
      amount: number;
      currency: string;
    };
  }>;

  @Prop({ required: true })
  status: string;

  @Prop({
    amount: Number,
    currency: String,
  })
  totalAmount: {
    amount: number;
    currency: string;
  };

  @Prop({ default: Date.now })
  createdAt: Date;
}

export const OrderSchema = SchemaFactory.createForClass(OrderDocument);

@Injectable()
export class MongoOrderRepository implements IOrderRepository {
  constructor(
    @InjectModel(OrderDocument.name)
    private readonly orderModel: Model<OrderDocument>,
  ) {}

  async findById(id: string): Promise<Order | null> {
    const document = await this.orderModel.findById(id).exec();
    return document ? OrderMapper.toDomain(document) : null;
  }

  async save(order: Order): Promise<void> {
    const document = OrderMapper.toDocument(order);
    
    if (order.id) {
      await this.orderModel.findByIdAndUpdate(order.id, document).exec();
    } else {
      await this.orderModel.create(document);
    }
  }

  async findByCustomerId(customerId: string): Promise<Order[]> {
    const documents = await this.orderModel
      .find({ customerId })
      .sort({ createdAt: -1 })
      .exec();
    
    return documents.map(doc => OrderMapper.toDomain(doc));
  }
}
```

### TypeScript Decorators pour DDD

#### Custom Decorators pour Validation

```typescript
// Decorator pour validation de Value Object
export function ValidateValueObject(target: any, propertyKey: string) {
  const originalMethod = target[propertyKey];

  target[propertyKey] = function (...args: any[]) {
    const result = originalMethod.apply(this, args);
    
    if (result && typeof result.isFailure === 'function' && result.isFailure) {
      throw new Error(`Validation failed: ${result.error}`);
    }
    
    return result;
  };
}

// Decorator pour Repository Injection
export const InjectRepository = (repositoryToken: string) => {
  return Inject(repositoryToken);
};

// Utilisation des decorators
export class UserService {
  constructor(
    @InjectRepository('USER_REPOSITORY')
    private readonly userRepository: IUserRepository,
  ) {}

  @ValidateValueObject
  async createUser(email: string, name: string): Promise<User> {
    const emailVO = Email.create(email);
    const user = User.create({
      email: emailVO.getValue(),
      name,
    });

    await this.userRepository.save(user.getValue());
    return user.getValue();
  }
}
```

#### Event Decorators

```typescript
// Decorator pour Event Handler
export function EventHandler(eventType: string) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    Reflect.defineMetadata('EVENT_TYPE', eventType, target, propertyKey);
  };
}

// Event Handler avec decorator
export class OrderEventHandlers {
  constructor(
    private readonly emailService: IEmailService,
    private readonly inventoryService: IInventoryService,
  ) {}

  @EventHandler('OrderCreatedEvent')
  async handleOrderCreated(event: OrderCreatedEvent): Promise<void> {
    // Réserver l'inventaire
    await this.inventoryService.reserve(event.aggregateId, event.items);
    
    // Envoyer confirmation par email
    await this.emailService.sendEmail(
      event.customerEmail,
      'Order Confirmation',
      `Your order ${event.aggregateId} has been created.`
    );
  }

  @EventHandler('OrderConfirmedEvent')
  async handleOrderConfirmed(event: OrderConfirmedEvent): Promise<void> {
    await this.emailService.sendEmail(
      event.customerEmail,
      'Order Confirmed',
      `Your order ${event.aggregateId} has been confirmed.`
    );
  }
}
```

## Testing Strategy

### Vitest Configuration pour DDD

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.{ts,js}'],
      exclude: [
        'src/**/*.spec.{ts,js}',
        'src/**/*.test.{ts,js}',
        'src/**/*.d.ts',
      ],
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80,
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@domain': resolve(__dirname, 'src/core'),
      '@application': resolve(__dirname, 'src/application'),
      '@infrastructure': resolve(__dirname, 'src/infrastructure'),
    },
  },
});
```

### Tests d'Architecture et de Domaine

```typescript
// Domain Entity Tests
describe('Order Domain Tests', () => {
  describe('Order Creation', () => {
    it('should create order with valid data', () => {
      // Given
      const customerId = 'customer-123';
      const items = [
        OrderItem.create('product-1', 2, Money.create(10, 'EUR').getValue()).getValue(),
        OrderItem.create('product-2', 1, Money.create(15, 'EUR').getValue()).getValue(),
      ];

      // When
      const result = Order.create(customerId, items);

      // Then
      expect(result.isSuccess).toBe(true);
      
      const order = result.getValue();
      expect(order.customerId).toBe(customerId);
      expect(order.items).toHaveLength(2);
      expect(order.totalAmount.amount).toBe(35);
      expect(order.status).toBe(OrderStatus.PENDING);
    });

    it('should fail when creating order without items', () => {
      // Given
      const customerId = 'customer-123';
      const items: OrderItem[] = [];

      // When
      const result = Order.create(customerId, items);

      // Then
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Order must have customer and items');
    });
  });

  describe('Order Confirmation', () => {
    it('should confirm pending order', () => {
      // Given
      const order = createValidOrder();

      // When
      const result = order.confirm();

      // Then
      expect(result.isSuccess).toBe(true);
      expect(order.status).toBe(OrderStatus.CONFIRMED);
    });

    it('should fail to confirm already confirmed order', () => {
      // Given
      const order = createValidOrder();
      order.confirm();

      // When
      const result = order.confirm();

      // Then
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Only pending orders can be confirmed');
    });
  });
});

// Application Service Tests
describe('OrderService Integration Tests', () => {
  let orderService: OrderService;
  let mockOrderRepository: jest.Mocked<IOrderRepository>;
  let mockEventBus: jest.Mocked<EventBus>;

  beforeEach(() => {
    mockOrderRepository = {
      findById: vi.fn(),
      save: vi.fn(),
      findByCustomerId: vi.fn(),
    };

    mockEventBus = {
      publish: vi.fn(),
    };

    orderService = new OrderService(mockOrderRepository, mockEventBus);
  });

  it('should create order successfully', async () => {
    // Given
    const command = new CreateOrderCommand('customer-123', [
      { productId: 'product-1', quantity: 2, unitPrice: 10, currency: 'EUR' },
    ]);

    mockOrderRepository.save.mockResolvedValue();

    // When
    const result = await orderService.createOrder(command);

    // Then
    expect(result.isSuccess).toBe(true);
    expect(mockOrderRepository.save).toHaveBeenCalledTimes(1);
    expect(mockEventBus.publish).toHaveBeenCalled();
  });
});
```

### Event Sourcing Tests

```typescript
describe('Event Sourced Order Repository', () => {
  let repository: EventSourcedOrderRepository;
  let mockEventStore: jest.Mocked<IEventStore>;

  beforeEach(() => {
    mockEventStore = {
      saveEvents: vi.fn(),
      getEventsForAggregate: vi.fn(),
    };

    repository = new EventSourcedOrderRepository(mockEventStore, mockEventBus);
  });

  it('should reconstruct order from events', async () => {
    // Given
    const orderId = 'order-123';
    const events = [
      new OrderCreatedEvent(orderId, 1, 'customer-123', [], 100, 'EUR'),
      new OrderConfirmedEvent(orderId, 2),
    ];

    mockEventStore.getEventsForAggregate.mockResolvedValue(events);

    // When
    const order = await repository.findById(orderId);

    // Then
    expect(order).toBeDefined();
    expect(order!.id).toBe(orderId);
    expect(order!.status).toBe(OrderStatus.CONFIRMED);
    expect(order!.version).toBe(2);
  });

  it('should save uncommitted events', async () => {
    // Given
    const order = createOrderWithEvents();
    const expectedEvents = order.getUncommittedEvents();

    // When
    await repository.save(order);

    // Then
    expect(mockEventStore.saveEvents).toHaveBeenCalledWith(
      order.id,
      expectedEvents,
      order.version
    );
  });
});
```

### CQRS Tests

```typescript
describe('CQRS Command and Query Tests', () => {
  describe('CreateOrderHandler', () => {
    let handler: CreateOrderHandler;
    let mockRepository: jest.Mocked<IOrderRepository>;

    beforeEach(() => {
      mockRepository = { save: vi.fn(), findById: vi.fn() };
      handler = new CreateOrderHandler(mockRepository, mockEventBus);
    });

    it('should handle create order command', async () => {
      // Given
      const command = new CreateOrderCommand('customer-123', [
        { productId: 'product-1', quantity: 1, unitPrice: 10, currency: 'EUR' },
      ]);

      // When
      const result = await handler.execute(command);

      // Then
      expect(result.isSuccess).toBe(true);
      expect(mockRepository.save).toHaveBeenCalled();
    });
  });

  describe('GetOrderByIdHandler', () => {
    let handler: GetOrderByIdHandler;
    let mockReadRepository: jest.Mocked<IOrderReadRepository>;

    beforeEach(() => {
      mockReadRepository = { findById: vi.fn() };
      handler = new GetOrderByIdHandler(mockReadRepository);
    });

    it('should return order read model', async () => {
      // Given
      const orderId = 'order-123';
      const expectedReadModel: OrderReadModel = {
        id: orderId,
        customerId: 'customer-123',
        customerName: 'John Doe',
        totalAmount: 100,
        currency: 'EUR',
        status: 'CONFIRMED',
        itemCount: 2,
        createdAt: new Date(),
      };

      mockReadRepository.findById.mockResolvedValue(expectedReadModel);

      // When
      const query = new GetOrderByIdQuery(orderId);
      const result = await handler.execute(query);

      // Then
      expect(result).toEqual(expectedReadModel);
      expect(mockReadRepository.findById).toHaveBeenCalledWith(orderId);
    });
  });
});
```

## Exemples Concrets

### Structure Projet E-commerce avec DDD

```
e-commerce-platform/
├── src/
│   ├── bounded-contexts/
│   │   ├── user-management/
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   │   └── user.entity.ts
│   │   │   │   ├── value-objects/
│   │   │   │   │   ├── email.vo.ts
│   │   │   │   │   └── user-name.vo.ts
│   │   │   │   ├── repositories/
│   │   │   │   │   └── user.repository.interface.ts
│   │   │   │   └── events/
│   │   │   │       ├── user-created.event.ts
│   │   │   │       └── user-updated.event.ts
│   │   │   ├── application/
│   │   │   │   ├── commands/
│   │   │   │   │   ├── create-user.command.ts
│   │   │   │   │   └── update-user.command.ts
│   │   │   │   ├── queries/
│   │   │   │   │   ├── get-user-by-id.query.ts
│   │   │   │   │   └── get-users.query.ts
│   │   │   │   ├── handlers/
│   │   │   │   │   ├── create-user.handler.ts
│   │   │   │   │   ├── update-user.handler.ts
│   │   │   │   │   ├── get-user-by-id.handler.ts
│   │   │   │   │   └── get-users.handler.ts
│   │   │   │   └── services/
│   │   │   │       └── user.service.ts
│   │   │   ├── infrastructure/
│   │   │   │   ├── repositories/
│   │   │   │   │   ├── typeorm-user.repository.ts
│   │   │   │   │   └── mongo-user.repository.ts
│   │   │   │   ├── mappers/
│   │   │   │   │   └── user.mapper.ts
│   │   │   │   └── entities/
│   │   │   │       └── user.entity.ts
│   │   │   ├── presentation/
│   │   │   │   ├── controllers/
│   │   │   │   │   └── user.controller.ts
│   │   │   │   └── dtos/
│   │   │   │       ├── create-user.dto.ts
│   │   │   │       └── update-user.dto.ts
│   │   │   └── user-management.module.ts
│   │   │
│   │   ├── product-catalog/
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   │   ├── product.entity.ts
│   │   │   │   │   └── category.entity.ts
│   │   │   │   ├── value-objects/
│   │   │   │   │   ├── money.vo.ts
│   │   │   │   │   ├── product-name.vo.ts
│   │   │   │   │   └── sku.vo.ts
│   │   │   │   └── aggregates/
│   │   │   │       └── product-catalog.aggregate.ts
│   │   │   ├── application/
│   │   │   ├── infrastructure/
│   │   │   ├── presentation/
│   │   │   └── product-catalog.module.ts
│   │   │
│   │   ├── order-management/
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   │   ├── order.entity.ts
│   │   │   │   │   └── order-item.entity.ts
│   │   │   │   ├── value-objects/
│   │   │   │   │   ├── order-status.vo.ts
│   │   │   │   │   └── quantity.vo.ts
│   │   │   │   ├── aggregates/
│   │   │   │   │   └── order.aggregate.ts
│   │   │   │   └── events/
│   │   │   │       ├── order-created.event.ts
│   │   │   │       ├── order-confirmed.event.ts
│   │   │   │       └── order-cancelled.event.ts
│   │   │   ├── application/
│   │   │   │   ├── sagas/
│   │   │   │   │   └── order-processing.saga.ts
│   │   │   │   └── projections/
│   │   │   │       └── order-summary.projection.ts
│   │   │   ├── infrastructure/
│   │   │   ├── presentation/
│   │   │   └── order-management.module.ts
│   │   │
│   │   └── payment/
│   │       ├── domain/
│   │       ├── application/
│   │       ├── infrastructure/
│   │       │   └── adapters/
│   │       │       ├── stripe-payment.adapter.ts
│   │       │       └── paypal-payment.adapter.ts
│   │       ├── presentation/
│   │       └── payment.module.ts
│   │
│   ├── shared/
│   │   ├── domain/
│   │   │   ├── aggregate-root.ts
│   │   │   ├── entity.ts
│   │   │   ├── value-object.ts
│   │   │   ├── domain-event.ts
│   │   │   └── result.ts
│   │   ├── infrastructure/
│   │   │   ├── event-store/
│   │   │   ├── message-bus/
│   │   │   └── database/
│   │   └── application/
│   │       ├── decorators/
│   │       ├── interfaces/
│   │       └── exceptions/
│   │
│   └── app.module.ts
│
├── test/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── docker-compose.yml
├── Dockerfile
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

### User Management avec Clean Architecture

```typescript
// domain/entities/user.entity.ts
interface UserProps {
  email: Email;
  name: UserName;
  hashedPassword: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class User extends AggregateRoot<UserProps> {
  private constructor(props: UserProps, id?: string) {
    super(props, id);
  }

  static create(props: {
    email: string;
    name: string;
    password: string;
  }): Result<User> {
    // Validation des Value Objects
    const emailResult = Email.create(props.email);
    if (emailResult.isFailure) {
      return Result.fail(emailResult.error);
    }

    const nameResult = UserName.create(props.name);
    if (nameResult.isFailure) {
      return Result.fail(nameResult.error);
    }

    // Hash du mot de passe
    const hashedPassword = bcrypt.hashSync(props.password, 10);

    const user = new User({
      email: emailResult.getValue(),
      name: nameResult.getValue(),
      hashedPassword,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Événement de domaine
    user.addDomainEvent(new UserCreatedEvent(user.id, props.email));

    return Result.ok(user);
  }

  public updateProfile(name: string, email: string): Result<void> {
    const nameResult = UserName.create(name);
    if (nameResult.isFailure) {
      return Result.fail(nameResult.error);
    }

    const emailResult = Email.create(email);
    if (emailResult.isFailure) {
      return Result.fail(emailResult.error);
    }

    this.props.name = nameResult.getValue();
    this.props.email = emailResult.getValue();
    this.props.updatedAt = new Date();

    this.addDomainEvent(new UserUpdatedEvent(this.id, email));

    return Result.ok();
  }

  public deactivate(): void {
    if (!this.props.isActive) {
      throw new Error('User is already deactivated');
    }

    this.props.isActive = false;
    this.props.updatedAt = new Date();

    this.addDomainEvent(new UserDeactivatedEvent(this.id));
  }

  public verifyPassword(password: string): boolean {
    return bcrypt.compareSync(password, this.props.hashedPassword);
  }

  // Getters
  get email(): Email {
    return this.props.email;
  }

  get name(): UserName {
    return this.props.name;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get createdAt(): Date {
    return this.props.createdAt!;
  }
}

// application/commands/create-user.command.ts
export class CreateUserCommand {
  constructor(
    public readonly email: string,
    public readonly name: string,
    public readonly password: string,
  ) {}
}

// application/handlers/create-user.handler.ts
@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: IUserRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CreateUserCommand): Promise<Result<string>> {
    // Vérifier l'unicité de l'email
    const existingUser = await this.userRepository.findByEmail(command.email);
    if (existingUser) {
      return Result.fail('User with this email already exists');
    }

    // Créer l'utilisateur
    const userResult = User.create({
      email: command.email,
      name: command.name,
      password: command.password,
    });

    if (userResult.isFailure) {
      return Result.fail(userResult.error);
    }

    const user = userResult.getValue();

    // Sauvegarder
    await this.userRepository.save(user);

    // Publier les événements
    user.domainEvents.forEach(event => this.eventBus.publish(event));
    user.clearEvents();

    return Result.ok(user.id);
  }
}

// presentation/controllers/user.controller.ts
@Controller('users')
@ApiTags('Users')
export class UserController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  async createUser(@Body() dto: CreateUserDto): Promise<ApiResponse<string>> {
    const command = new CreateUserCommand(dto.email, dto.name, dto.password);
    const result = await this.commandBus.execute(command);

    if (result.isFailure) {
      throw new BadRequestException(result.error);
    }

    return {
      success: true,
      data: result.getValue(),
      message: 'User created successfully',
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  async getUserById(@Param('id') id: string): Promise<ApiResponse<UserDto>> {
    const query = new GetUserByIdQuery(id);
    const user = await this.queryBus.execute(query);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      success: true,
      data: UserMapper.toDto(user),
      message: 'User retrieved successfully',
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update user profile' })
  async updateUser(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
  ): Promise<ApiResponse<void>> {
    const command = new UpdateUserCommand(id, dto.name, dto.email);
    const result = await this.commandBus.execute(command);

    if (result.isFailure) {
      throw new BadRequestException(result.error);
    }

    return {
      success: true,
      message: 'User updated successfully',
    };
  }
}
```

### Order Processing avec CQRS/ES

```typescript
// domain/aggregates/order.aggregate.ts
export class Order extends EventSourcedAggregateRoot<OrderProps> {
  private constructor(props?: OrderProps, id?: string) {
    super(props, id);
  }

  static create(customerId: string, items: OrderItem[]): Order {
    const order = new Order();
    const orderId = uuidv4();
    
    const totalAmount = order.calculateTotal(items);
    
    order.addEvent(new OrderCreatedEvent(
      orderId,
      1,
      customerId,
      items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice.amount,
        currency: item.unitPrice.currency,
      })),
      totalAmount.amount,
      totalAmount.currency,
    ));

    return order;
  }

  public confirm(): void {
    if (this.props.status !== OrderStatus.PENDING) {
      throw new Error('Only pending orders can be confirmed');
    }

    this.addEvent(new OrderConfirmedEvent(this.id, this._version + 1));
  }

  public cancel(reason: string): void {
    if (this.props.status === OrderStatus.DELIVERED) {
      throw new Error('Delivered orders cannot be cancelled');
    }

    this.addEvent(new OrderCancelledEvent(this.id, this._version + 1, reason));
  }

  protected apply(event: DomainEvent): void {
    switch (event.constructor.name) {
      case 'OrderCreatedEvent':
        this.applyOrderCreated(event as OrderCreatedEvent);
        break;
      case 'OrderConfirmedEvent':
        this.applyOrderConfirmed(event as OrderConfirmedEvent);
        break;
      case 'OrderCancelledEvent':
        this.applyOrderCancelled(event as OrderCancelledEvent);
        break;
    }
  }

  private applyOrderCreated(event: OrderCreatedEvent): void {
    this._id = event.aggregateId;
    this.props = {
      customerId: event.customerId,
      items: event.items.map(item => OrderItem.create(
        item.productId,
        item.quantity,
        Money.create(item.unitPrice, item.currency).getValue()
      ).getValue()),
      status: OrderStatus.PENDING,
      totalAmount: Money.create(event.totalAmount, event.currency).getValue(),
      createdAt: event.occurredOn,
    };
  }

  private applyOrderConfirmed(event: OrderConfirmedEvent): void {
    this.props.status = OrderStatus.CONFIRMED;
  }

  private applyOrderCancelled(event: OrderCancelledEvent): void {
    this.props.status = OrderStatus.CANCELLED;
  }

  private calculateTotal(items: OrderItem[]): Money {
    let total = Money.create(0, 'EUR').getValue();
    
    for (const item of items) {
      total = total.add(item.getTotal()).getValue();
    }
    
    return total;
  }
}

// application/sagas/order-processing.saga.ts
@Injectable()
export class OrderProcessingSaga {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly paymentService: PaymentService,
    private readonly inventoryService: InventoryService,
    private readonly emailService: EmailService,
  ) {}

  @Saga()
  orderCreated = (events$: Observable<any>) => {
    return events$.pipe(
      ofType(OrderCreatedEvent),
      mergeMap(async (event: OrderCreatedEvent) => {
        try {
          // Étape 1: Réserver l'inventaire
          const reservationResult = await this.inventoryService.reserve(
            event.aggregateId,
            event.items
          );

          if (reservationResult.isSuccess) {
            return new ProcessPaymentCommand(
              event.aggregateId,
              event.totalAmount,
              event.currency
            );
          } else {
            return new CancelOrderCommand(
              event.aggregateId,
              'Inventory reservation failed'
            );
          }
        } catch (error) {
          return new CancelOrderCommand(
            event.aggregateId,
            `Saga error: ${error.message}`
          );
        }
      })
    );
  };

  @Saga()
  paymentProcessed = (events$: Observable<any>) => {
    return events$.pipe(
      ofType(PaymentProcessedEvent),
      mergeMap(async (event: PaymentProcessedEvent) => {
        if (event.success) {
          return [
            new ConfirmOrderCommand(event.orderId),
            new SendOrderConfirmationEmailCommand(event.orderId),
          ];
        } else {
          return [
            new ReleaseInventoryCommand(event.orderId),
            new CancelOrderCommand(event.orderId, 'Payment failed'),
          ];
        }
      }),
      mergeMap(commands => commands)
    );
  };

  @Saga()
  orderConfirmed = (events$: Observable<any>) => {
    return events$.pipe(
      ofType(OrderConfirmedEvent),
      map((event: OrderConfirmedEvent) => 
        new StartShippingProcessCommand(event.aggregateId)
      )
    );
  };
}

// application/projections/order-summary.projection.ts
@Injectable()
export class OrderSummaryProjection {
  constructor(
    @InjectRepository(OrderSummaryEntity)
    private readonly repository: Repository<OrderSummaryEntity>,
  ) {}

  @EventsHandler(OrderCreatedEvent)
  async handleOrderCreated(event: OrderCreatedEvent): Promise<void> {
    const orderSummary = new OrderSummaryEntity();
    orderSummary.id = event.aggregateId;
    orderSummary.customerId = event.customerId;
    orderSummary.totalAmount = event.totalAmount;
    orderSummary.currency = event.currency;
    orderSummary.status = 'PENDING';
    orderSummary.itemCount = event.items.length;
    orderSummary.createdAt = event.occurredOn;

    await this.repository.save(orderSummary);
  }

  @EventsHandler(OrderConfirmedEvent)
  async handleOrderConfirmed(event: OrderConfirmedEvent): Promise<void> {
    await this.repository.update(
      { id: event.aggregateId },
      { status: 'CONFIRMED' }
    );
  }

  @EventsHandler(OrderCancelledEvent)
  async handleOrderCancelled(event: OrderCancelledEvent): Promise<void> {
    await this.repository.update(
      { id: event.aggregateId },
      { status: 'CANCELLED' }
    );
  }
}

// presentation/controllers/order.controller.ts
@Controller('orders')
@ApiTags('Orders')
export class OrderController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new order' })
  async createOrder(@Body() dto: CreateOrderDto): Promise<ApiResponse<string>> {
    const command = new CreateOrderCommand(dto.customerId, dto.items);
    const result = await this.commandBus.execute(command);

    if (result.isFailure) {
      throw new BadRequestException(result.error);
    }

    return {
      success: true,
      data: result.getValue(),
      message: 'Order created successfully',
    };
  }

  @Put(':id/confirm')
  @ApiOperation({ summary: 'Confirm an order' })
  async confirmOrder(@Param('id') id: string): Promise<ApiResponse<void>> {
    const command = new ConfirmOrderCommand(id);
    const result = await this.commandBus.execute(command);

    if (result.isFailure) {
      throw new BadRequestException(result.error);
    }

    return {
      success: true,
      message: 'Order confirmed successfully',
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order details' })
  async getOrder(@Param('id') id: string): Promise<ApiResponse<OrderDto>> {
    const query = new GetOrderByIdQuery(id);
    const order = await this.queryBus.execute(query);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return {
      success: true,
      data: order,
      message: 'Order retrieved successfully',
    };
  }

  @Get('customer/:customerId')
  @ApiOperation({ summary: 'Get orders by customer' })
  async getOrdersByCustomer(
    @Param('customerId') customerId: string,
    @Query() query: PaginationDto,
  ): Promise<ApiResponse<PaginatedResult<OrderSummaryDto>>> {
    const getOrdersQuery = new GetOrdersByCustomerQuery(
      customerId,
      query.page,
      query.limit,
    );
    
    const result = await this.queryBus.execute(getOrdersQuery);

    return {
      success: true,
      data: result,
      message: 'Orders retrieved successfully',
    };
  }
}
```

## Métriques et Performance

### Performance Metrics Clean Architecture

#### Métriques de Code Quality

```typescript
// scripts/architecture-metrics.ts
import { promises as fs } from 'fs';
import { join } from 'path';

interface ArchitectureMetrics {
  layerCoupling: LayerCouplingMetrics;
  domainPurity: DomainPurityMetrics;
  testCoverage: TestCoverageMetrics;
  cyclomaticComplexity: ComplexityMetrics;
}

interface LayerCouplingMetrics {
  presentationToDomain: number; // Should be 0
  infrastructureToDomain: number; // Should be 0
  applicationToInfrastructure: number; // Should be minimal
}

class ArchitectureAnalyzer {
  async analyzeProject(projectPath: string): Promise<ArchitectureMetrics> {
    const sourceFiles = await this.getAllTSFiles(projectPath);
    
    return {
      layerCoupling: await this.analyzeLayerCoupling(sourceFiles),
      domainPurity: await this.analyzeDomainPurity(sourceFiles),
      testCoverage: await this.analyzeTestCoverage(),
      cyclomaticComplexity: await this.analyzeComplexity(sourceFiles),
    };
  }

  private async analyzeLayerCoupling(files: string[]): Promise<LayerCouplingMetrics> {
    let presentationToDomain = 0;
    let infrastructureToDomain = 0;
    let applicationToInfrastructure = 0;

    for (const file of files) {
      const content = await fs.readFile(file, 'utf-8');
      const imports = this.extractImports(content);
      
      if (file.includes('/presentation/')) {
        presentationToDomain += imports.filter(imp => 
          imp.includes('/domain/') && !imp.includes('/application/')
        ).length;
      }
      
      if (file.includes('/infrastructure/')) {
        infrastructureToDomain += imports.filter(imp => 
          imp.includes('/domain/')
        ).length;
      }
      
      if (file.includes('/application/')) {
        applicationToInfrastructure += imports.filter(imp => 
          imp.includes('/infrastructure/')
        ).length;
      }
    }

    return {
      presentationToDomain,
      infrastructureToDomain,
      applicationToInfrastructure,
    };
  }

  private async analyzeDomainPurity(files: string[]): Promise<DomainPurityMetrics> {
    const domainFiles = files.filter(f => f.includes('/domain/'));
    let externalDependencies = 0;
    let totalDomainFiles = domainFiles.length;

    for (const file of domainFiles) {
      const content = await fs.readFile(file, 'utf-8');
      const imports = this.extractImports(content);
      
      // Compter les imports qui ne sont pas du domaine ou des utilitaires
      externalDependencies += imports.filter(imp => 
        !imp.includes('/domain/') && 
        !imp.includes('/shared/') &&
        !imp.startsWith('uuid') &&
        !imp.startsWith('date-fns')
      ).length;
    }

    return {
      purityScore: (totalDomainFiles - externalDependencies) / totalDomainFiles,
      externalDependencies,
      totalFiles: totalDomainFiles,
    };
  }

  private extractImports(content: string): string[] {
    const importRegex = /import.*from\s+['"]([^'"]+)['"]/g;
    const imports: string[] = [];
    let match;

    while ((match = importRegex.exec(content)) !== null) {
      imports.push(match[1]);
    }

    return imports;
  }
}

// Usage
const analyzer = new ArchitectureAnalyzer();
analyzer.analyzeProject('./src').then(metrics => {
  console.log('Architecture Metrics:', JSON.stringify(metrics, null, 2));
  
  // Validation des règles architecturales
  if (metrics.layerCoupling.presentationToDomain > 0) {
    console.error('❌ Violation: Presentation layer should not depend on Domain layer directly');
    process.exit(1);
  }
  
  if (metrics.layerCoupling.infrastructureToDomain > 0) {
    console.error('❌ Violation: Infrastructure layer should not depend on Domain layer');
    process.exit(1);
  }
  
  if (metrics.domainPurity.purityScore < 0.9) {
    console.error('❌ Violation: Domain layer purity score is too low');
    process.exit(1);
  }
  
  console.log('✅ All architecture rules are respected');
});
```

#### Performance Monitoring

```typescript
// shared/infrastructure/monitoring/performance-monitor.ts
import { Injectable } from '@nestjs/common';
import { performance } from 'perf_hooks';

interface PerformanceMetrics {
  operation: string;
  duration: number;
  timestamp: Date;
  layer: 'presentation' | 'application' | 'domain' | 'infrastructure';
  success: boolean;
  errorMessage?: string;
}

@Injectable()
export class PerformanceMonitor {
  private metrics: PerformanceMetrics[] = [];

  async measureOperation<T>(
    operation: string,
    layer: string,
    fn: () => Promise<T> | T,
  ): Promise<T> {
    const start = performance.now();
    let success = true;
    let errorMessage: string | undefined;
    let result: T;

    try {
      result = await fn();
    } catch (error) {
      success = false;
      errorMessage = error.message;
      throw error;
    } finally {
      const end = performance.now();
      const duration = end - start;

      this.metrics.push({
        operation,
        duration,
        timestamp: new Date(),
        layer: layer as any,
        success,
        errorMessage,
      });

      // Log si l'opération est trop lente
      if (duration > 1000) {
        console.warn(`⚠️ Slow operation detected: ${operation} took ${duration.toFixed(2)}ms`);
      }
    }

    return result!;
  }

  getMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  getAverageByLayer(layer: string): number {
    const layerMetrics = this.metrics.filter(m => m.layer === layer && m.success);
    if (layerMetrics.length === 0) return 0;
    
    return layerMetrics.reduce((sum, m) => sum + m.duration, 0) / layerMetrics.length;
  }

  getSlowOperations(threshold: number = 500): PerformanceMetrics[] {
    return this.metrics.filter(m => m.duration > threshold);
  }

  clearMetrics(): void {
    this.metrics = [];
  }
}

// Decorator pour mesurer automatiquement les performances
export function MeasurePerformance(layer: string) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const monitor = new PerformanceMonitor();
      const operation = `${target.constructor.name}.${propertyKey}`;
      
      return monitor.measureOperation(operation, layer, () => 
        originalMethod.apply(this, args)
      );
    };

    return descriptor;
  };
}

// Usage dans les services
@Injectable()
export class OrderService {
  @MeasurePerformance('application')
  async createOrder(command: CreateOrderCommand): Promise<Result<string>> {
    // Implémentation...
  }

  @MeasurePerformance('application')
  async getOrderById(id: string): Promise<Order | null> {
    // Implémentation...
  }
}
```

#### Load Testing pour API

```typescript
// test/load/order-api.load.test.ts
import { test } from '@playwright/test';
import { faker } from '@faker-js/faker';

const API_BASE_URL = process.env.API_URL || 'http://localhost:3000';
const CONCURRENT_USERS = 50;
const TEST_DURATION = 60 * 1000; // 1 minute

test.describe('Order API Load Tests', () => {
  test('Create orders under load', async () => {
    const promises: Promise<any>[] = [];

    // Créer plusieurs utilisateurs concurrent
    for (let i = 0; i < CONCURRENT_USERS; i++) {
      promises.push(simulateUser(i));
    }

    // Attendre que tous les utilisateurs terminent
    const results = await Promise.allSettled(promises);
    
    // Analyser les résultats
    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;
    
    console.log(`Load test results: ${successful} successful, ${failed} failed`);
    
    // Seuil de succès: au moins 95% de réussite
    expect(successful / CONCURRENT_USERS).toBeGreaterThan(0.95);
  });
});

async function simulateUser(userId: number): Promise<void> {
  const startTime = Date.now();
  let requests = 0;
  
  while (Date.now() - startTime < TEST_DURATION) {
    try {
      // Créer une commande
      const orderData = {
        customerId: faker.string.uuid(),
        items: [
          {
            productId: faker.string.uuid(),
            quantity: faker.number.int({ min: 1, max: 5 }),
            unitPrice: faker.number.float({ min: 10, max: 100 }),
            currency: 'EUR',
          },
        ],
      };

      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      const orderId = result.data;

      // Récupérer la commande créée
      const getResponse = await fetch(`${API_BASE_URL}/orders/${orderId}`);
      if (!getResponse.ok) {
        throw new Error(`GET failed: HTTP ${getResponse.status}`);
      }

      requests++;

      // Petite pause entre les requêtes
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      console.error(`User ${userId} error:`, error.message);
      throw error;
    }
  }
  
  console.log(`User ${userId} completed ${requests} requests`);
}
```

### Monitoring et Observability

```typescript
// shared/infrastructure/monitoring/app-monitoring.ts
import { Injectable } from '@nestjs/common';
import * as prometheus from 'prom-client';

@Injectable()
export class MonitoringService {
  private readonly httpRequestDuration = new prometheus.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status_code', 'layer'],
    buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
  });

  private readonly httpRequestTotal = new prometheus.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status_code'],
  });

  private readonly domainEventsTotal = new prometheus.Counter({
    name: 'domain_events_total',
    help: 'Total number of domain events published',
    labelNames: ['event_type', 'bounded_context'],
  });

  private readonly aggregateOperations = new prometheus.Histogram({
    name: 'aggregate_operation_duration_seconds',
    help: 'Duration of aggregate operations',
    labelNames: ['aggregate_type', 'operation'],
    buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1],
  });

  recordHttpRequest(
    method: string,
    route: string,
    statusCode: number,
    duration: number,
    layer: string,
  ): void {
    this.httpRequestDuration
      .labels(method, route, statusCode.toString(), layer)
      .observe(duration);
    
    this.httpRequestTotal
      .labels(method, route, statusCode.toString())
      .inc();
  }

  recordDomainEvent(eventType: string, boundedContext: string): void {
    this.domainEventsTotal
      .labels(eventType, boundedContext)
      .inc();
  }

  recordAggregateOperation(
    aggregateType: string,
    operation: string,
    duration: number,
  ): void {
    this.aggregateOperations
      .labels(aggregateType, operation)
      .observe(duration);
  }

  getMetrics(): string {
    return prometheus.register.metrics();
  }
}

// Middleware pour monitoring HTTP
export function MonitoringMiddleware(monitoringService: MonitoringService) {
  return (req: any, res: any, next: any) => {
    const start = Date.now();
    
    res.on('finish', () => {
      const duration = (Date.now() - start) / 1000;
      monitoringService.recordHttpRequest(
        req.method,
        req.route?.path || req.path,
        res.statusCode,
        duration,
        'presentation',
      );
    });
    
    next();
  };
}
```

Ce guide complet couvre les aspects les plus importants de Clean Architecture et Domain-Driven Design dans le contexte du développement moderne 2025, avec des exemples pratiques en TypeScript, NestJS, et des patterns testables. Il fournit une base solide pour construire des applications maintenables, scalables et bien architecturées.