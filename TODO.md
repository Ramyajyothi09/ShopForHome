# Admin Dashboard Implementation TODO

## Backend Enhancements
- [x] Add Order and OrderItem models
- [x] Update ShopForHomeDbContext to include Orders and OrderItems
- [x] Add checkout endpoint in CartApiController to create orders and update stock
- [x] Create UserAdminController for user CRUD and role management
- [x] Create StockAdminController for stock management and notifications
- [x] Create SalesAdminController for sales reports
- [x] Add bulk product upload via CSV endpoint
- [x] Run database migrations

## Frontend Admin Dashboard
- [x] Create admin module with sidebar and top navbar layout
- [x] Add admin routing with guards
- [x] Create admin dashboard page
- [x] Create user management page
- [x] Create product management page
- [x] Create stock management page
- [x] Create sales reports page
- [ ] Update navbar to show admin links for admin users
- [x] Add admin services for API calls

## Access Control
- [ ] Add SuperAdmin role support
- [ ] Implement authorization policies for admin routes
- [ ] Test role-based access

## Testing and Verification
- [ ] Test checkout and stock updates
- [ ] Test admin features
- [ ] Verify authorization
