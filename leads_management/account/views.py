from django.contrib.auth import authenticate
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.authtoken.models import Token
from .models import UserProfile
from .serializers import RegisterSerializer


class RegisterView(APIView):
    permission_classes = []

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():
            requested_role = serializer.validated_data.get('role', 'employee')

            if requested_role == 'manager' and not request.user.is_authenticated:
                return Response(
                    {"error": "Only admin users can create manager accounts."},
                    status=status.HTTP_403_FORBIDDEN
                )

            user = serializer.save()

            profile, _ = UserProfile.objects.get_or_create(user=user)

            if profile.role != requested_role:
                profile.role = requested_role
                profile.save()

            return Response({"message": "User registered successfully.",
                             "role": requested_role}, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = []

    def post(self, request):
        user = authenticate(username=request.data.get('username'),
                            password=request.data.get('password'))
        if user is None:
            return Response({"error": "Invalid username or password."},
                            status=status.HTTP_401_UNAUTHORIZED)
        token, _ = Token.objects.get_or_create(user=user)
        role = 'admin' if user.is_superuser else getattr(getattr(user, 'profile', None), 'role', 'employee')
        return Response({"message": "Login successful.", "username": user.username,
                         "role": role, "token": token.key}, status=status.HTTP_200_OK)
