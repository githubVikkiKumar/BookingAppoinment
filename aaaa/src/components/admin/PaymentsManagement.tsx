import React, { useState } from 'react';
import { Search, Filter, Download, Eye, RefreshCw, CreditCard, DollarSign, Calendar, User, Stethoscope, TrendingUp, TrendingDown, FileText, Mail, Phone, Plus, BarChart3, PieChart, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

// Enhanced dummy data with more fields
const dummyPayments = [
  { 
    id: 1, 
    user: "John Doe", 
    doctor: "Dr. Emily Brown", 
    amount: 200, 
    status: "Success", 
    date: "2025-09-25",
    paymentMethod: "Credit Card",
    transactionId: "TXN123456789",
    userEmail: "john@email.com",
    userPhone: "123-456-7890",
    refundAmount: 0,
    commission: 20,
    commissionRate: 10,
    processingFee: 5,
    netAmount: 175,
    currency: "USD",
    gateway: "Stripe",
    invoiceNumber: "INV-001",
    appointmentId: "APT-001",
    refundReason: "",
    refundDate: "",
    refundStatus: "",
    createdAt: "2025-09-25T10:30:00Z",
    updatedAt: "2025-09-25T10:30:00Z"
  },
  { 
    id: 2, 
    user: "Jane Smith", 
    doctor: "Dr. Alex Johnson", 
    amount: 150, 
    status: "Refunded", 
    date: "2025-09-24",
    paymentMethod: "Debit Card",
    transactionId: "TXN987654321",
    userEmail: "jane@email.com",
    userPhone: "987-654-3210",
    refundAmount: 150,
    commission: 0,
    commissionRate: 10,
    processingFee: 3,
    netAmount: 0,
    currency: "USD",
    gateway: "PayPal",
    invoiceNumber: "INV-002",
    appointmentId: "APT-002",
    refundReason: "Patient cancelled appointment",
    refundDate: "2025-09-24",
    refundStatus: "Completed",
    createdAt: "2025-09-24T14:20:00Z",
    updatedAt: "2025-09-24T16:45:00Z"
  },
  { 
    id: 3, 
    user: "Mike Wilson", 
    doctor: "Dr. Sarah Davis", 
    amount: 300, 
    status: "Success", 
    date: "2025-09-23",
    paymentMethod: "UPI",
    transactionId: "TXN456789123",
    userEmail: "mike@email.com",
    userPhone: "555-123-4567",
    refundAmount: 0,
    commission: 30,
    commissionRate: 10,
    processingFee: 8,
    netAmount: 262,
    currency: "USD",
    gateway: "Razorpay",
    invoiceNumber: "INV-003",
    appointmentId: "APT-003",
    refundReason: "",
    refundDate: "",
    refundStatus: "",
    createdAt: "2025-09-23T09:15:00Z",
    updatedAt: "2025-09-23T09:15:00Z"
  },
  { 
    id: 4, 
    user: "Lisa Anderson", 
    doctor: "Dr. Robert Lee", 
    amount: 500, 
    status: "Pending", 
    date: "2025-09-22",
    paymentMethod: "Bank Transfer",
    transactionId: "TXN789123456",
    userEmail: "lisa@email.com",
    userPhone: "444-555-6666",
    refundAmount: 0,
    commission: 0,
    commissionRate: 10,
    processingFee: 12,
    netAmount: 0,
    currency: "USD",
    gateway: "Bank Transfer",
    invoiceNumber: "INV-004",
    appointmentId: "APT-004",
    refundReason: "",
    refundDate: "",
    refundStatus: "",
    createdAt: "2025-09-22T11:45:00Z",
    updatedAt: "2025-09-22T11:45:00Z"
  },
  { 
    id: 5, 
    user: "David Brown", 
    doctor: "Dr. Emily Brown", 
    amount: 180, 
    status: "Failed", 
    date: "2025-09-21",
    paymentMethod: "Credit Card",
    transactionId: "TXN321654987",
    userEmail: "david@email.com",
    userPhone: "111-222-3333",
    refundAmount: 0,
    commission: 0,
    commissionRate: 10,
    processingFee: 4,
    netAmount: 0,
    currency: "USD",
    gateway: "Stripe",
    invoiceNumber: "INV-005",
    appointmentId: "APT-005",
    refundReason: "",
    refundDate: "",
    refundStatus: "",
    createdAt: "2025-09-21T16:30:00Z",
    updatedAt: "2025-09-21T16:35:00Z"
  },
  { 
    id: 6, 
    user: "Sarah Johnson", 
    doctor: "Dr. Michael Chen", 
    amount: 250, 
    status: "Success", 
    date: "2025-09-20",
    paymentMethod: "UPI",
    transactionId: "TXN654321987",
    userEmail: "sarah@email.com",
    userPhone: "777-888-9999",
    refundAmount: 0,
    commission: 25,
    commissionRate: 10,
    processingFee: 6,
    netAmount: 219,
    currency: "USD",
    gateway: "Razorpay",
    invoiceNumber: "INV-006",
    appointmentId: "APT-006",
    refundReason: "",
    refundDate: "",
    refundStatus: "",
    createdAt: "2025-09-20T13:20:00Z",
    updatedAt: "2025-09-20T13:20:00Z"
  },
  { 
    id: 7, 
    user: "Robert Davis", 
    doctor: "Dr. Jessica White", 
    amount: 400, 
    status: "Success", 
    date: "2025-09-19",
    paymentMethod: "Credit Card",
    transactionId: "TXN147258369",
    userEmail: "robert@email.com",
    userPhone: "333-444-5555",
    refundAmount: 0,
    commission: 40,
    commissionRate: 10,
    processingFee: 10,
    netAmount: 350,
    currency: "USD",
    gateway: "Stripe",
    invoiceNumber: "INV-007",
    appointmentId: "APT-007",
    refundReason: "",
    refundDate: "",
    refundStatus: "",
    createdAt: "2025-09-19T08:45:00Z",
    updatedAt: "2025-09-19T08:45:00Z"
  },
];

const PaymentsManagement: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [gatewayFilter, setGatewayFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedPayment, setSelectedPayment] = useState<any>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [refundReason, setRefundReason] = useState('');
  const [refundAmount, setRefundAmount] = useState(0);

  const paymentMethods = [...new Set(dummyPayments.map(p => p.paymentMethod))];
  const gateways = [...new Set(dummyPayments.map(p => p.gateway))];

  // Enhanced filtering and sorting
  const filteredPayments = dummyPayments.filter(payment => {
    const matchesSearch = payment.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         payment.doctor.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         payment.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         payment.transactionId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         payment.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || payment.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesMethod = methodFilter === 'all' || payment.paymentMethod === methodFilter;
    const matchesGateway = gatewayFilter === 'all' || payment.gateway === gatewayFilter;
    return matchesSearch && matchesStatus && matchesMethod && matchesGateway;
  });

  // Sorting logic
  const sortedPayments = [...filteredPayments].sort((a, b) => {
    let aValue: any = a[sortBy as keyof typeof a];
    let bValue: any = b[sortBy as keyof typeof b];
    
    if (sortBy === 'date' || sortBy === 'createdAt' || sortBy === 'updatedAt') {
      aValue = new Date(aValue as string).getTime();
      bValue = new Date(bValue as string).getTime();
    }
    
    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = (bValue as string).toLowerCase();
    }
    
    if (sortOrder === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });

  // Pagination
  const totalPages = Math.ceil(sortedPayments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedPayments = sortedPayments.slice(startIndex, endIndex);

  // Revenue calculations
  const totalRevenue = dummyPayments
    .filter(p => p.status === 'Success')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalCommission = dummyPayments
    .filter(p => p.status === 'Success')
    .reduce((sum, p) => sum + p.commission, 0);

  const totalRefunds = dummyPayments
    .filter(p => p.status === 'Refunded')
    .reduce((sum, p) => sum + p.refundAmount, 0);

  const totalProcessingFees = dummyPayments
    .filter(p => p.status === 'Success')
    .reduce((sum, p) => sum + p.processingFee, 0);

  const netRevenue = totalRevenue - totalRefunds - totalProcessingFees;

  const handleViewPayment = (payment: any) => {
    setSelectedPayment(payment);
    setShowPaymentModal(true);
  };

  const handleRefundPayment = (payment: any) => {
    setSelectedPayment(payment);
    setRefundAmount(payment.amount);
    setShowRefundModal(true);
  };

  const handleProcessRefund = () => {
    if (window.confirm(`Are you sure you want to refund $${refundAmount} to ${selectedPayment?.user}?\n\nReason: ${refundReason}`)) {
      alert(`Refund processed successfully!\n\nUser: ${selectedPayment?.user}\nAmount: $${refundAmount}\nReason: ${refundReason}`);
      setShowRefundModal(false);
      setRefundReason('');
      setRefundAmount(0);
      setSelectedPayment(null);
    }
  };

  const handleDownloadInvoice = (payment: any) => {
    alert(`Downloading invoice for: ${payment.user}\nInvoice Number: ${payment.invoiceNumber}\nTransaction ID: ${payment.transactionId}`);
    // Here you would typically trigger a download
  };

  const handleSendEmail = (payment: any) => {
    alert(`Opening email client to send invoice to: ${payment.userEmail}`);
    // Here you would typically open email client
  };

  const handleCallUser = (payment: any) => {
    alert(`Calling user: ${payment.user} at ${payment.userPhone}`);
    // Here you would typically initiate a call
  };

  const handleExportPayments = () => {
    alert('Exporting payments data to CSV...');
    // Here you would typically export data
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Success': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Failed': return 'bg-red-100 text-red-800';
      case 'Refunded': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Success': return <CheckCircle className="w-4 h-4" />;
      case 'Pending': return <Clock className="w-4 h-4" />;
      case 'Failed': return <XCircle className="w-4 h-4" />;
      case 'Refunded': return <RefreshCw className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payments & Billing</h2>
          <p className="text-gray-600">Manage all payment transactions, billing, and refunds</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500">
            Total Transactions: {dummyPayments.length} | Showing: {filteredPayments.length}
          </div>
          <button
            onClick={handleExportPayments}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center">
            <Plus className="w-4 h-4 mr-2" />
            Add Payment
          </button>
        </div>
      </div>

      {/* Revenue & Commission Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Total Revenue</p>
              <p className="text-lg font-semibold text-gray-900">${totalRevenue.toLocaleString()}</p>
              <p className="text-xs text-green-600">+12% from last month</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Commission</p>
              <p className="text-lg font-semibold text-gray-900">${totalCommission.toLocaleString()}</p>
              <p className="text-xs text-blue-600">10% rate</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <RefreshCw className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Refunds</p>
              <p className="text-lg font-semibold text-gray-900">${totalRefunds.toLocaleString()}</p>
              <p className="text-xs text-red-600">-8% from last month</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <CreditCard className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Processing Fees</p>
              <p className="text-lg font-semibold text-gray-900">${totalProcessingFees.toLocaleString()}</p>
              <p className="text-xs text-purple-600">Gateway fees</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Net Revenue</p>
              <p className="text-lg font-semibold text-gray-900">${netRevenue.toLocaleString()}</p>
              <p className="text-xs text-indigo-600">After all fees</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by user, doctor, email, transaction ID, or invoice number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="success">Success</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-gray-400" />
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Methods</option>
                {paymentMethods.map(method => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={gatewayFilter}
                onChange={(e) => setGatewayFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Gateways</option>
                {gateways.map(gateway => (
                  <option key={gateway} value={gateway}>{gateway}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split('-');
                  setSortBy(field);
                  setSortOrder(order);
                }}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="date-desc">Latest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="amount-desc">Highest Amount</option>
                <option value="amount-asc">Lowest Amount</option>
                <option value="user-asc">User A-Z</option>
                <option value="user-desc">User Z-A</option>
                <option value="doctor-asc">Doctor A-Z</option>
                <option value="doctor-desc">Doctor Z-A</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('transactionId')}
                >
                  Transaction {sortBy === 'transactionId' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('user')}
                >
                  Patient {sortBy === 'user' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('doctor')}
                >
                  Doctor {sortBy === 'doctor' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('amount')}
                >
                  Amount {sortBy === 'amount' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Method</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('date')}
                >
                  Date {sortBy === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{payment.transactionId}</div>
                    <div className="text-sm text-gray-500">ID: {payment.id} • {payment.invoiceNumber}</div>
                    <div className="text-xs text-gray-400">{payment.gateway}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-medium">
                          {payment.user.split(' ').map((n: string) => n[0]).join('')}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{payment.user}</div>
                        <div className="text-sm text-gray-500">{payment.userEmail}</div>
                        <div className="text-xs text-gray-400">{payment.userPhone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center">
                        <Stethoscope className="w-4 h-4 text-white" />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{payment.doctor}</div>
                        <div className="text-xs text-gray-500">{payment.appointmentId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">${payment.amount}</div>
                    {payment.commission > 0 && (
                      <div className="text-sm text-gray-500">Commission: ${payment.commission}</div>
                    )}
                    {payment.processingFee > 0 && (
                      <div className="text-xs text-gray-400">Fee: ${payment.processingFee}</div>
                    )}
                    {payment.netAmount > 0 && (
                      <div className="text-xs text-green-600">Net: ${payment.netAmount}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <CreditCard className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-900">{payment.paymentMethod}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(payment.status)}`}>
                      {getStatusIcon(payment.status)}
                      <span className="ml-1">{payment.status}</span>
                    </span>
                    {payment.refundAmount > 0 && (
                      <div className="text-xs text-red-600 mt-1">Refunded: ${payment.refundAmount}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-900">{payment.date}</span>
                    </div>
                    <div className="text-xs text-gray-500">{payment.createdAt.split('T')[1].split('.')[0]}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleViewPayment(payment)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                        title="View Payment Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleSendEmail(payment)}
                        className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                        title="Send Invoice Email"
                      >
                        <Mail className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleCallUser(payment)}
                        className="text-purple-600 hover:text-purple-900 p-1 rounded hover:bg-purple-50"
                        title="Call User"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                      {payment.status === 'Success' && (
                        <button
                          onClick={() => handleRefundPayment(payment)}
                          className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                          title="Process Refund"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDownloadInvoice(payment)}
                        className="text-indigo-600 hover:text-indigo-900 p-1 rounded hover:bg-indigo-50"
                        title="Download Invoice"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
        <div className="flex-1 flex justify-between sm:hidden">
          <button 
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button 
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{startIndex + 1}</span> to <span className="font-medium">{Math.min(endIndex, sortedPayments.length)}</span> of{' '}
              <span className="font-medium">{sortedPayments.length}</span> results
            </p>
          </div>
          <div>
            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
              <button 
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                    page === currentPage
                      ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                      : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button 
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* Payment Details Modal */}
      {showPaymentModal && selectedPayment && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Payment Details</h3>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-4">
                <div className="flex items-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-lg font-medium">
                      {selectedPayment.user.split(' ').map((n: string) => n[0]).join('')}
                    </span>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-lg font-semibold text-gray-900">{selectedPayment.user}</h4>
                    <p className="text-sm text-gray-500">{selectedPayment.userEmail}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Transaction ID</label>
                    <p className="text-sm text-gray-900">{selectedPayment.transactionId}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Invoice Number</label>
                    <p className="text-sm text-gray-900">{selectedPayment.invoiceNumber}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Amount</label>
                    <p className="text-sm text-gray-900">${selectedPayment.amount}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Commission</label>
                    <p className="text-sm text-gray-900">${selectedPayment.commission}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Processing Fee</label>
                    <p className="text-sm text-gray-900">${selectedPayment.processingFee}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Net Amount</label>
                    <p className="text-sm text-gray-900">${selectedPayment.netAmount}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Payment Method</label>
                    <p className="text-sm text-gray-900">{selectedPayment.paymentMethod}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Gateway</label>
                    <p className="text-sm text-gray-900">{selectedPayment.gateway}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Status</label>
                    <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedPayment.status)}`}>
                      {getStatusIcon(selectedPayment.status)}
                      <span className="ml-1">{selectedPayment.status}</span>
                    </span>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Date</label>
                    <p className="text-sm text-gray-900">{selectedPayment.date}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Doctor</label>
                    <p className="text-sm text-gray-900">{selectedPayment.doctor}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Appointment ID</label>
                    <p className="text-sm text-gray-900">{selectedPayment.appointmentId}</p>
                  </div>
                </div>
                {selectedPayment.refundAmount > 0 && (
                  <div className="bg-red-50 p-3 rounded-lg">
                    <h5 className="text-sm font-medium text-red-800">Refund Information</h5>
                    <p className="text-sm text-red-700">Amount: ${selectedPayment.refundAmount}</p>
                    <p className="text-sm text-red-700">Reason: {selectedPayment.refundReason}</p>
                    <p className="text-sm text-red-700">Date: {selectedPayment.refundDate}</p>
                    <p className="text-sm text-red-700">Status: {selectedPayment.refundStatus}</p>
                  </div>
                )}
                <div className="flex justify-end space-x-2 pt-4">
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      setShowPaymentModal(false);
                      handleDownloadInvoice(selectedPayment);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Download Invoice
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Refund Management Modal */}
      {showRefundModal && selectedPayment && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Process Refund</h3>
                <button
                  onClick={() => setShowRefundModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-4">
                <div className="bg-yellow-50 p-3 rounded-lg">
                  <h5 className="text-sm font-medium text-yellow-800">Payment Information</h5>
                  <p className="text-sm text-yellow-700">User: {selectedPayment.user}</p>
                  <p className="text-sm text-yellow-700">Amount: ${selectedPayment.amount}</p>
                  <p className="text-sm text-yellow-700">Transaction: {selectedPayment.transactionId}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Refund Amount</label>
                  <input
                    type="number"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(Number(e.target.value))}
                    max={selectedPayment.amount}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Refund Reason</label>
                  <textarea
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    placeholder="Enter reason for refund..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="flex justify-end space-x-2 pt-4">
                  <button
                    onClick={() => setShowRefundModal(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleProcessRefund}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    Process Refund
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentsManagement;
