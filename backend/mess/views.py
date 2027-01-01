from datetime import date
from rest_framework import generics, status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied
from .models import Absence, Expense, Review, User
from .permissions import IsAdminRole
from .serializers import AbsenceSerializer, ExpenseSerializer, MemberSerializer, ReviewSerializer

class MeView(APIView):
    def get(self, request): return Response(MemberSerializer(request.user).data)

class MemberListView(generics.ListAPIView):
    serializer_class = MemberSerializer
    queryset = User.objects.filter(role="member", is_active=True).order_by("first_name", "username")

class ExpenseViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseSerializer
    queryset = Expense.objects.all()
    permission_classes = [IsAuthenticated]
    def get_permissions(self):
        classes = [IsAuthenticated, IsAdminRole] if self.action not in ["list", "retrieve"] else [IsAuthenticated]
        return [permission() for permission in classes]
    def perform_create(self, serializer): serializer.save(created_by=self.request.user)

class AbsenceViewSet(viewsets.ModelViewSet):
    serializer_class = AbsenceSerializer
    http_method_names = ["get", "post", "delete", "head", "options"]
    def get_queryset(self):
        qs = Absence.objects.select_related("member")
        return qs if self.request.user.role == "admin" else qs.filter(member=self.request.user)
    def create(self, request, *args, **kwargs):
        if request.user.role != "member":
            return Response({"detail": "Only members can mark absences."}, status=status.HTTP_403_FORBIDDEN)
        try: chosen = date.fromisoformat(request.data.get("date", ""))
        except (TypeError, ValueError): return Response({"date": "Use YYYY-MM-DD."}, status=400)
        if chosen < date.today(): return Response({"date": "Past absences cannot be added."}, status=400)
        obj, _ = Absence.objects.get_or_create(member=request.user, date=chosen)
        return Response(self.get_serializer(obj).data, status=status.HTTP_201_CREATED)

class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    queryset = Review.objects.select_related("member").all()
    http_method_names = ["get", "post", "head", "options"]
    def perform_create(self, serializer):
        if self.request.user.role == "admin": raise PermissionDenied("Admins cannot submit reviews.")
        serializer.save(member=self.request.user)
