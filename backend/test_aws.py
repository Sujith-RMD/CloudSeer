import boto3

try:
    ec2 = boto3.client('ec2')
    response = ec2.describe_instances()

    print("✅ AWS CONNECTED SUCCESSFULLY")
    print(response)

except Exception as e:
    print("❌ ERROR:", e)